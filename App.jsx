import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Menu,
  X,
  UserRound,
  Building2,
  Plus,
  LogOut,
  LayoutDashboard,
  Clock3,
  Wallet,
  FileText,
  CheckCircle2,
  Trash2,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const API = "http://localhost:5000/api";
const money = (v) => v || "Salary not disclosed";
const date = (v) =>
  new Date(v).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("cb_user") || "null"),
  );
  const [token, setToken] = useState(
    () => localStorage.getItem("cb_token") || "",
  );
  const [page, setPage] = useState("home");
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [modal, setModal] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  async function api(path, options = {}) {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) },
    });
    const data = await res
      .json()
      .catch(() => ({ message: "Unexpected server response." }));
    if (!res.ok) throw new Error(data.message || "Something went wrong.");
    return data;
  }
  async function loadJobs() {
    setLoading(true);
    try {
      setJobs(
        await api(
          `/jobs?search=${encodeURIComponent(search)}&location=${encodeURIComponent(location)}&type=${encodeURIComponent(type)}`,
        ),
      );
    } catch (e) {
      setNotice(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadJobs();
  }, [search, location, type]);
  useEffect(() => {
    if (user && page === "dashboard") loadDashboard();
  }, [page, user]);
  async function loadDashboard() {
    try {
      if (user.role === "candidate")
        setApplications(await api("/candidate/applications"));
      else {
        const [j, a] = await Promise.all([
          api("/employer/jobs"),
          api("/employer/applications"),
        ]);
        setMyJobs(j);
        setApplications(a);
      }
    } catch (e) {
      setNotice(e.message);
    }
  }
  function loginSuccess(data) {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("cb_user", JSON.stringify(data.user));
    localStorage.setItem("cb_token", data.token);
    setModal("");
    setPage("dashboard");
    setNotice(`Welcome, ${data.user.name}!`);
  }
  function logout() {
    setUser(null);
    setToken("");
    localStorage.removeItem("cb_user");
    localStorage.removeItem("cb_token");
    setPage("home");
    setNotice("You have been logged out.");
  }
  function openJob(job) {
    setSelected(job);
    setPage("detail");
    window.scrollTo(0, 0);
  }
  const featured = useMemo(() => jobs.slice(0, 3), [jobs]);

  return (
    <div className="app">
      <header className="nav">
        <div className="nav-inner">
          <button className="brand" onClick={() => setPage("home")}>
            <span className="brand-mark">
              <BriefcaseBusiness size={19} />
            </span>
            career<span>ly.</span>
          </button>
          <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
            <button
              onClick={() => {
                setPage("home");
                setMobileMenu(false);
              }}
              className={page === "home" ? "active" : ""}
            >
              Home
            </button>
            <button
              onClick={() => {
                setPage("jobs");
                setMobileMenu(false);
              }}
              className={page === "jobs" ? "active" : ""}
            >
              Find Jobs
            </button>
            {user && (
              <button
                onClick={() => {
                  setPage("dashboard");
                  setMobileMenu(false);
                }}
              >
                Dashboard
              </button>
            )}
          </nav>
          <div className="nav-actions">
            {user ? (
              <>
                <span className="user-chip">
                  <span className="avatar">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  <span className="user-name">{user.name}</span>
                </span>
                <button className="btn btn-outline small" onClick={logout}>
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn btn-ghost small"
                  onClick={() => setModal("login")}
                >
                  Log in
                </button>
                <button
                  className="btn btn-primary small"
                  onClick={() => setModal("register")}
                >
                  Get started <ArrowUpRight size={15} />
                </button>
              </>
            )}
          </div>
          <button
            className="menu-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {notice && (
        <div className="notice">
          <span>{notice}</span>
          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {page === "home" && (
        <main>
          <section className="hero">
            <div className="hero-orb orb-one"></div>
            <div className="hero-orb orb-two"></div>
            <div className="hero-content">
              <div className="eyebrow">
                <Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE
              </div>
              <h1>
                Find work that
                <br />
                <em>moves you forward.</em>
              </h1>
              <p className="hero-copy">
                Discover opportunities, meet great teams, and take the next step
                in your career journey.
              </p>
              <SearchBox
                search={search}
                setSearch={setSearch}
                location={location}
                setLocation={setLocation}
                onSearch={() => setPage("jobs")}
              />
              <div className="hero-proof">
                <div className="proof-avatars">
                  <b>A</b>
                  <b>J</b>
                  <b>M</b>
                  <b>+</b>
                </div>
                <span>Opportunities for every career stage</span>
              </div>
            </div>
            <div className="hero-art">
              <div className="art-card card-main">
                <div className="art-top">
                  <span className="dot green"></span>
                  <span className="dot yellow"></span>
                  <span className="dot red"></span>
                </div>
                <div className="art-title">Your career dashboard</div>
                <div className="art-line wide"></div>
                <div className="art-line"></div>
                <div className="art-job">
                  <div className="art-logo purple">D</div>
                  <div>
                    <b>Product Designer</b>
                    <small>Designly · Remote</small>
                  </div>
                  <span className="tag">New</span>
                </div>
                <div className="art-job">
                  <div className="art-logo orange">S</div>
                  <div>
                    <b>Frontend Developer</b>
                    <small>Studio North · Pune</small>
                  </div>
                </div>
                <div className="art-job">
                  <div className="art-logo blue">N</div>
                  <div>
                    <b>UI Engineer</b>
                    <small>Nova Labs · Hybrid</small>
                  </div>
                </div>
              </div>
              <div className="float-note">
                <span className="float-icon">
                  <CheckCircle2 size={18} />
                </span>
                <div>
                  <b>Good things ahead!</b>
                  <small>Your next opportunity awaits</small>
                </div>
              </div>
              <div className="float-stat">
                <b>{jobs.length}+</b>
                <small>Open opportunities</small>
              </div>
            </div>
          </section>

          <section className="section trusted">
            <div className="trusted-label">
              A simple place to start your career search
            </div>
            <div className="trust-items">
              <span>Discover</span>
              <span>Connect</span>
              <span>Apply</span>
              <span>Grow</span>
            </div>
          </section>
          <section className="section featured-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow dark">FRESH OPPORTUNITIES</div>
                <h2>
                  Featured <em>jobs.</em>
                </h2>
                <p>Handpicked roles to help you make your next move.</p>
              </div>
              <button className="text-link" onClick={() => setPage("jobs")}>
                Explore all jobs <ArrowUpRight size={16} />
              </button>
            </div>
            {loading ? (
              <p className="muted">Loading opportunities...</p>
            ) : (
              <div className="job-grid">
                {featured.map((j) => (
                  <JobCard key={j.id} job={j} onClick={() => openJob(j)} />
                ))}
                {!featured.length && (
                  <Empty
                    title="No jobs posted yet"
                    text="New opportunities will appear here once employers post them."
                  />
                )}
              </div>
            )}
          </section>
          <section className="cta">
            <div>
              <div className="eyebrow">READY WHEN YOU ARE</div>
              <h2>
                Your next opportunity
                <br />
                could be one click away.
              </h2>
            </div>
            <button
              className="btn btn-white"
              onClick={() => (user ? setPage("jobs") : setModal("register"))}
            >
              Start exploring <ArrowUpRight size={17} />
            </button>
          </section>
        </main>
      )}

      {page === "jobs" && (
        <main className="page-wrap">
          <div className="page-intro">
            <div className="eyebrow dark">OPPORTUNITY BOARD</div>
            <h1>
              Find your <em>fit.</em>
            </h1>
            <p>Search roles that match your skills, interests and ambitions.</p>
          </div>
          <div className="filter-bar">
            <div className="filter-input">
              <Search />
              <input
                placeholder="Job title, company or keyword"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-input">
              <MapPin />
              <input
                placeholder="City or remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All job types</option>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Contract</option>
              <option>Remote</option>
            </select>
            <button className="btn btn-primary" onClick={loadJobs}>
              Search jobs
            </button>
          </div>
          <div className="results-head">
            <b>{jobs.length} opportunities</b>
            <span>Newest first</span>
          </div>
          <div className="job-grid">
            {jobs.map((j) => (
              <JobCard key={j.id} job={j} onClick={() => openJob(j)} />
            ))}
            {!jobs.length && (
              <Empty
                title="No matching jobs"
                text="Try a different keyword or location."
              />
            )}
          </div>
        </main>
      )}

      {page === "detail" && selected && (
        <main className="page-wrap detail-wrap">
          <button className="back-link" onClick={() => setPage("jobs")}>
            ← Back to jobs
          </button>
          <div className="detail-layout">
            <section className="detail-main">
              <div className="company-logo large">{selected.company?.[0]}</div>
              <div className="eyebrow dark">JOB OPPORTUNITY</div>
              <h1>{selected.title}</h1>
              <div className="detail-company">
                {selected.company} <span>·</span> {selected.location}
              </div>
              <div className="detail-tags">
                <span>{selected.job_type}</span>
                <span>
                  <Wallet size={14} />
                  {money(selected.salary)}
                </span>
                <span>
                  <Clock3 size={14} />
                  {date(selected.created_at)}
                </span>
              </div>
              <hr />
              <h3>About the role</h3>
              <p className="detail-text">{selected.description}</p>
              <h3>What we're looking for</h3>
              <p className="detail-text">
                {selected.requirements ||
                  "Please contact the employer for further information about role requirements."}
              </p>
              <h3>About the company</h3>
              <p className="detail-text">
                {selected.company} is looking for motivated people to join its
                team.
              </p>
            </section>
            <aside className="apply-card">
              <div className="eyebrow dark">TAKE THE NEXT STEP</div>
              <h3>Interested in this role?</h3>
              <p>
                Submit your application and share your resume with the employer.
              </p>
              <button
                className="btn btn-primary full"
                onClick={() =>
                  user?.role === "candidate"
                    ? setModal("apply")
                    : !user
                      ? setModal("login")
                      : setNotice("Employer accounts cannot apply for jobs.")
                }
              >
                Apply for this job <ArrowUpRight size={16} />
              </button>
              <div className="secure-note">
                <CheckCircle2 size={15} /> Your details are handled securely
              </div>
            </aside>
          </div>
        </main>
      )}

      {page === "dashboard" && user && (
        <main className="page-wrap dashboard-wrap">
          <div className="dash-heading">
            <div>
              <div className="eyebrow dark">YOUR WORKSPACE</div>
              <h1>
                Hello, <em>{user.name.split(" ")[0]}.</em>
              </h1>
              <p>
                Manage your{" "}
                {user.role === "candidate"
                  ? "applications and career activity"
                  : "job posts and applicants"}{" "}
                in one place.
              </p>
            </div>
            <span className="role-pill">
              {user.role === "candidate" ? (
                <UserRound size={15} />
              ) : (
                <Building2 size={15} />
              )}{" "}
              {user.role}
            </span>
          </div>
          {user.role === "employer" && (
            <div className="dash-actions">
              <button
                className="btn btn-primary"
                onClick={() => setModal("post")}
              >
                <Plus size={16} /> Post a new job
              </button>
            </div>
          )}
          {user.role === "candidate" ? (
            <>
              <h2 className="dash-subtitle">
                My applications <span>{applications.length}</span>
              </h2>
              <div className="application-list">
                {applications.map((a) => (
                  <div className="application-row" key={a.id}>
                    <div className="company-logo">{a.company?.[0]}</div>
                    <div className="application-info">
                      <b>{a.title}</b>
                      <span>
                        {a.company} · {a.location}
                      </span>
                      <small>Applied {date(a.created_at)}</small>
                    </div>
                    <span
                      className={`status ${a.status.toLowerCase().replace(" ", "-")}`}
                    >
                      {a.status}
                    </span>
                    <a
                      className="resume-link"
                      href={`http://localhost:5000${a.resume_path}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FileText size={15} /> Resume
                    </a>
                  </div>
                ))}
                {!applications.length && (
                  <Empty
                    title="No applications yet"
                    text="Explore jobs and apply to roles that interest you."
                    action={() => setPage("jobs")}
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="dash-subtitle">
                Your job posts <span>{myJobs.length}</span>
              </h2>
              <div className="job-grid">
                {myJobs.map((j) => (
                  <div className="job-card" key={j.id}>
                    <div className="job-card-top">
                      <div className="company-logo">{j.company?.[0]}</div>
                      <span className="job-type">{j.job_type}</span>
                    </div>
                    <h3>{j.title}</h3>
                    <div className="job-company">
                      {j.company} · {j.location}
                    </div>
                    <div className="job-card-bottom">
                      <span>{date(j.created_at)}</span>
                      <button
                        className="icon-btn danger"
                        onClick={async () => {
                          if (confirm("Delete this job post?")) {
                            try {
                              await api(`/jobs/${j.id}`, { method: "DELETE" });
                              loadDashboard();
                            } catch (e) {
                              setNotice(e.message);
                            }
                          }
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                {!myJobs.length && (
                  <Empty
                    title="No jobs posted"
                    text="Create your first job listing to start receiving applications."
                    action={() => setModal("post")}
                  />
                )}
              </div>
              <h2 className="dash-subtitle applicants-title">
                Applicant activity <span>{applications.length}</span>
              </h2>
              <div className="application-list">
                {applications.map((a) => (
                  <div className="application-row" key={a.id}>
                    <div className="company-logo">{a.candidate_name?.[0]}</div>
                    <div className="application-info">
                      <b>{a.candidate_name}</b>
                      <span>
                        {a.candidate_email} · {a.job_title}
                      </span>
                      <small>Applied {date(a.created_at)}</small>
                    </div>
                    <select
                      className="status-select"
                      value={a.status}
                      onChange={async (e) => {
                        try {
                          await api(`/employer/applications/${a.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          loadDashboard();
                        } catch (err) {
                          setNotice(err.message);
                        }
                      }}
                    >
                      <option>Submitted</option>
                      <option>Under Review</option>
                      <option>Shortlisted</option>
                      <option>Rejected</option>
                    </select>
                    <a
                      className="resume-link"
                      href={`http://localhost:5000${a.resume_path}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FileText size={15} /> Resume
                    </a>
                  </div>
                ))}
                {!applications.length && (
                  <Empty
                    title="No applicants yet"
                    text="Applications will show here when candidates apply."
                  />
                )}
              </div>
            </>
          )}
        </main>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <button
            className="brand footer-brand"
            onClick={() => setPage("home")}
          >
            <span className="brand-mark">
              <BriefcaseBusiness size={18} />
            </span>
            career<span>ly.</span>
          </button>
          <p>Helping people find work that feels like a step forward.</p>
          <span>© 2026 Careerly. Built for opportunity.</span>
        </div>
      </footer>

      {modal && (
        <Modal onClose={() => setModal("")}>
          {modal === "login" && (
            <AuthForm
              mode="login"
              onSubmit={async (body) => {
                try {
                  loginSuccess(
                    await api("/auth/login", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(body),
                    }),
                  );
                } catch (e) {
                  throw e;
                }
              }}
              switchMode={() => setModal("register")}
            />
          )}
          {modal === "register" && (
            <AuthForm
              mode="register"
              onSubmit={async (body) => {
                try {
                  loginSuccess(
                    await api("/auth/register", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(body),
                    }),
                  );
                } catch (e) {
                  throw e;
                }
              }}
              switchMode={() => setModal("login")}
            />
          )}
          {modal === "post" && (
            <PostForm
              onSubmit={async (body) => {
                await api("/jobs", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(body),
                });
                setModal("");
                setNotice("Your job has been published.");
                loadDashboard();
                loadJobs();
              }}
            />
          )}
          {modal === "apply" && (
            <ApplyForm
              onSubmit={async (form) => {
                await api(`/jobs/${selected.id}/apply`, {
                  method: "POST",
                  body: form,
                });
                setModal("");
                setNotice("Your application was submitted successfully.");
                setPage("dashboard");
                loadDashboard();
              }}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

function SearchBox({ search, setSearch, location, setLocation, onSearch }) {
  return (
    <div className="hero-search">
      <div className="search-field">
        <Search size={19} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          placeholder="Job title or keyword"
        />
      </div>
      <div className="search-divider"></div>
      <div className="search-field">
        <MapPin size={19} />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          placeholder="Location"
        />
      </div>
      <button className="btn btn-primary" onClick={onSearch}>
        Find jobs <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
function JobCard({ job, onClick }) {
  return (
    <article className="job-card clickable" onClick={onClick}>
      <div className="job-card-top">
        <div className="company-logo">{job.company?.[0]?.toUpperCase()}</div>
        <span className="job-type">{job.job_type}</span>
      </div>
      <h3>{job.title}</h3>
      <div className="job-company">{job.company}</div>
      <div className="job-meta">
        <span>
          <MapPin size={14} />
          {job.location}
        </span>
        <span>
          <Wallet size={14} />
          {money(job.salary)}
        </span>
      </div>
      <div className="job-card-bottom">
        <span>Posted {date(job.created_at)}</span>
        <button className="arrow-btn" aria-label="View job">
          <ArrowUpRight size={17} />
        </button>
      </div>
    </article>
  );
}
function Empty({ title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <BriefcaseBusiness />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="btn btn-primary" onClick={action}>
          Explore jobs
        </button>
      )}
    </div>
  );
}
function Modal({ children, onClose }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <button className="modal-close" onClick={onClose}>
          <X />
        </button>
        {children}
      </div>
    </div>
  );
}
function AuthForm({ mode, onSubmit, switchMode }) {
  const [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      role: "candidate",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="form">
      <div className="eyebrow dark">
        {mode === "login" ? "WELCOME BACK" : "JOIN THE COMMUNITY"}
      </div>
      <h2>{mode === "login" ? "Log in to Careerly" : "Create your account"}</h2>
      <p>
        {mode === "login"
          ? "Pick up where you left off."
          : "A better opportunity starts with a profile."}
      </p>
      {mode === "register" && (
        <>
          <label>
            Full name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </label>
          <label>
            I am joining as
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="candidate">Candidate / Job seeker</option>
              <option value="employer">Employer</option>
            </select>
          </label>
        </>
      )}
      <label>
        Email address
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          minLength="8"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="At least 8 characters"
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <button disabled={busy} className="btn btn-primary full">
        {busy
          ? "Please wait..."
          : mode === "login"
            ? "Log in"
            : "Create account"}{" "}
        <ArrowUpRight size={16} />
      </button>
      <div className="form-switch">
        {mode === "login"
          ? "Don't have an account?"
          : "Already have an account?"}{" "}
        <button type="button" onClick={switchMode}>
          {mode === "login" ? "Sign up" : "Log in"}
        </button>
      </div>
    </form>
  );
}
function PostForm({ onSubmit }) {
  const [f, setF] = useState({
      title: "",
      company: "",
      location: "",
      job_type: "Full-time",
      salary: "",
      description: "",
      requirements: "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const update = (k, v) => setF((p) => ({ ...p, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit(f);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="eyebrow dark">EMPLOYER WORKSPACE</div>
      <h2>Post a new job</h2>
      <p>Share the opportunity with candidates.</p>
      <div className="form-grid">
        <label>
          Job title
          <input
            required
            value={f.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Frontend Developer"
          />
        </label>
        <label>
          Company name
          <input
            required
            value={f.company}
            onChange={(e) => update("company", e.target.value)}
            placeholder="Company"
          />
        </label>
        <label>
          Location
          <input
            required
            value={f.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="Pune / Remote"
          />
        </label>
        <label>
          Job type
          <select
            value={f.job_type}
            onChange={(e) => update("job_type", e.target.value)}
          >
            {["Full-time", "Part-time", "Internship", "Contract", "Remote"].map(
              (x) => (
                <option>{x}</option>
              ),
            )}
          </select>
        </label>
      </div>
      <label>
        Salary / stipend
        <input
          value={f.salary}
          onChange={(e) => update("salary", e.target.value)}
          placeholder="e.g. ₹3–5 LPA or Not disclosed"
        />
      </label>
      <label>
        Job description
        <textarea
          required
          rows="4"
          value={f.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Describe the role and responsibilities..."
        />
      </label>
      <label>
        Requirements
        <textarea
          rows="3"
          value={f.requirements}
          onChange={(e) => update("requirements", e.target.value)}
          placeholder="Skills, education and experience..."
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <button disabled={busy} className="btn btn-primary full">
        {busy ? "Publishing..." : "Publish job"} <ArrowUpRight size={16} />
      </button>
    </form>
  );
}
function ApplyForm({ onSubmit }) {
  const [file, setFile] = useState(null),
    [letter, setLetter] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!file) {
      setError("Please select your resume.");
      return;
    }
    const fd = new FormData();
    fd.append("resume", file);
    fd.append("cover_letter", letter);
    setBusy(true);
    setError("");
    try {
      await onSubmit(fd);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="eyebrow dark">JOB APPLICATION</div>
      <h2>Apply for this role</h2>
      <p>
        Attach your latest resume. Accepted formats: PDF, DOC, DOCX (max 5 MB).
      </p>
      <label>
        Resume upload
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          required
          onChange={(e) => setFile(e.target.files[0])}
        />
      </label>
      {file && (
        <div className="file-picked">
          <FileText size={16} />
          {file.name}
        </div>
      )}
      <label>
        Cover letter (optional)
        <textarea
          rows="5"
          value={letter}
          onChange={(e) => setLetter(e.target.value)}
          placeholder="Tell the employer why you're interested..."
        />
      </label>
      {error && <div className="form-error">{error}</div>}
      <button disabled={busy} className="btn btn-primary full">
        {busy ? "Submitting..." : "Submit application"}{" "}
        <ArrowUpRight size={16} />
      </button>
    </form>
  );
}
