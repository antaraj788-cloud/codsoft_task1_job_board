import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { fileURLToPath } from "url";
import { pool, initDb } from "./db.js";
import { auth } from "./middleware.js";

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadDir));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 250 }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) =>
    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`,
    ),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if ([".pdf", ".doc", ".docx"].includes(ext)) cb(null, true);
    else cb(new Error("Only PDF, DOC or DOCX resumes are allowed."));
  },
});

async function sendNotice(to, subject, text) {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    console.log(`[Email skipped: SMTP not configured] ${to} — ${subject}`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    text,
  });
}

app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", app: "CodSoft Job Board API" }),
);

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !["candidate", "employer"].includes(role)
    )
      return res
        .status(400)
        .json({
          message: "Please complete all fields and select a valid role.",
        });
    if (password.length < 8)
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters." });
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role",
      [name.trim(), email.trim().toLowerCase(), hash, role],
    );
    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.status(201).json({ user, token });
  } catch (e) {
    if (e.code === "23505")
      return res
        .status(409)
        .json({ message: "This email is already registered." });
    console.error(e);
    res.status(500).json({ message: "Could not create account." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE email=$1", [
      email?.trim().toLowerCase(),
    ]);
    const userRow = result.rows[0];
    if (
      !userRow ||
      !(await bcrypt.compare(password || "", userRow.password_hash))
    )
      return res.status(401).json({ message: "Invalid email or password." });
    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
    };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ user, token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Login failed." });
  }
});

app.get("/api/jobs", async (req, res) => {
  try {
    const { search = "", location = "", type = "" } = req.query;
    const result = await pool.query(
      `
      SELECT j.*, u.name AS employer_name
      FROM jobs j JOIN users u ON u.id=j.employer_id
      WHERE ($1='' OR j.title ILIKE '%'||$1||'%' OR j.company ILIKE '%'||$1||'%' OR j.description ILIKE '%'||$1||'%')
      AND ($2='' OR j.location ILIKE '%'||$2||'%')
      AND ($3='' OR j.job_type=$3)
      ORDER BY j.created_at DESC`,
      [search, location, type],
    );
    res.json(result.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Could not load jobs." });
  }
});

app.get("/api/jobs/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT j.*,u.name AS employer_name FROM jobs j JOIN users u ON u.id=j.employer_id WHERE j.id=$1`,
      [req.params.id],
    );
    if (!result.rows[0])
      return res.status(404).json({ message: "Job not found." });
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ message: "Could not load job." });
  }
});

app.post("/api/jobs", auth("employer"), async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      job_type,
      salary = "",
      description,
      requirements = "",
    } = req.body;
    if (
      ![title, company, location, job_type, description].every((v) =>
        String(v || "").trim(),
      )
    )
      return res
        .status(400)
        .json({ message: "Please fill in all required job fields." });
    const result = await pool.query(
      `INSERT INTO jobs(employer_id,title,company,location,job_type,salary,description,requirements)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        req.user.id,
        title.trim(),
        company.trim(),
        location.trim(),
        job_type,
        salary,
        description.trim(),
        requirements,
      ],
    );
    res.status(201).json(result.rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Could not post job." });
  }
});

app.get("/api/employer/jobs", auth("employer"), async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM jobs WHERE employer_id=$1 ORDER BY created_at DESC",
    [req.user.id],
  );
  res.json(result.rows);
});

app.delete("/api/jobs/:id", auth("employer"), async (req, res) => {
  const result = await pool.query(
    "DELETE FROM jobs WHERE id=$1 AND employer_id=$2 RETURNING id",
    [req.params.id, req.user.id],
  );
  if (!result.rowCount)
    return res.status(404).json({ message: "Job not found or not yours." });
  res.json({ message: "Job deleted." });
});

app.post(
  "/api/jobs/:id/apply",
  auth("candidate"),
  (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message });
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file)
        return res
          .status(400)
          .json({ message: "Please attach your resume (PDF/DOC/DOCX)." });
      const job = await pool.query(
        "SELECT j.title,u.email FROM jobs j JOIN users u ON u.id=j.employer_id WHERE j.id=$1",
        [req.params.id],
      );
      if (!job.rows[0]) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: "Job not found." });
      }
      const result = await pool.query(
        `INSERT INTO applications(job_id,candidate_id,cover_letter,resume_path)
       VALUES($1,$2,$3,$4) RETURNING *`,
        [
          req.params.id,
          req.user.id,
          req.body.cover_letter || "",
          `/uploads/${path.basename(req.file.path)}`,
        ],
      );
      await sendNotice(
        job.rows[0].email,
        "New job application",
        `${req.user.name} applied for ${job.rows[0].title}.`,
      );
      await sendNotice(
        req.user.email,
        "Application submitted",
        `Your application for ${job.rows[0].title} was submitted.`,
      );
      res
        .status(201)
        .json({
          message: "Application submitted successfully.",
          application: result.rows[0],
        });
    } catch (e) {
      if (req.file && fs.existsSync(req.file.path))
        fs.unlinkSync(req.file.path);
      if (e.code === "23505")
        return res
          .status(409)
          .json({ message: "You have already applied for this job." });
      console.error(e);
      res.status(500).json({ message: "Could not submit application." });
    }
  },
);

app.get("/api/candidate/applications", auth("candidate"), async (req, res) => {
  const result = await pool.query(
    `
    SELECT a.id,a.status,a.created_at,a.resume_path,a.cover_letter,j.title,j.company,j.location,j.id AS job_id
    FROM applications a JOIN jobs j ON j.id=a.job_id
    WHERE a.candidate_id=$1 ORDER BY a.created_at DESC`,
    [req.user.id],
  );
  res.json(result.rows);
});

app.get("/api/employer/applications", auth("employer"), async (req, res) => {
  const result = await pool.query(
    `
    SELECT a.id,a.status,a.created_at,a.resume_path,a.cover_letter,
      j.title AS job_title,j.id AS job_id,u.name AS candidate_name,u.email AS candidate_email
    FROM applications a JOIN jobs j ON j.id=a.job_id JOIN users u ON u.id=a.candidate_id
    WHERE j.employer_id=$1 ORDER BY a.created_at DESC`,
    [req.user.id],
  );
  res.json(result.rows);
});

app.patch(
  "/api/employer/applications/:id",
  auth("employer"),
  async (req, res) => {
    const { status } = req.body;
    if (
      !["Submitted", "Under Review", "Shortlisted", "Rejected"].includes(status)
    )
      return res.status(400).json({ message: "Invalid application status." });
    const result = await pool.query(
      `
    UPDATE applications a SET status=$1
    FROM jobs j WHERE a.job_id=j.id AND a.id=$2 AND j.employer_id=$3
    RETURNING a.id,a.status`,
      [status, req.params.id, req.user.id],
    );
    if (!result.rowCount)
      return res.status(404).json({ message: "Application not found." });
    res.json(result.rows[0]);
  },
);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

await initDb();
app.listen(PORT, () => console.log(`API ready at http://localhost:${PORT}`));
