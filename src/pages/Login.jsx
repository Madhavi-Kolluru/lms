
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail
} from "lucide-react";

import { loginUser } from "../utils/auth";
import "../styles/Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Message received after teacher registration
  const notice = location.state?.message || "";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      const user = loginUser({
        email: form.email.trim(),
        password: form.password
      });

      navigate(`/${user.role}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      {/* Left visual section */}
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          <span className="brand-mark">
            <BookOpen size={24} />
          </span>
          <span>lms-ngitl</span>
        </Link>

        <div className="auth-visual-copy">
          <span className="auth-eyebrow">WELCOME BACK</span>

          <h1>
            Your learning
            <br />
            journey continues
            <span>.</span>
          </h1>

          <p>
            Sign in to access your courses, connect with your teachers,
            and continue building your future.
          </p>

          <div className="auth-visual-note">
            <span className="note-dot"></span>
            <span>Learn. Grow. Achieve.</span>
          </div>
        </div>

        <div className="auth-visual-footer">
          <p>Empowering learning through technology.</p>
        </div>
      </section>

      {/* Right login section */}
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-mobile-brand">
            <span className="brand-mark">
              <BookOpen size={22} />
            </span>
            <span>lms-ngitl</span>
          </Link>

          <div className="auth-form-heading">
            <span className="auth-eyebrow">YOUR ACCOUNT</span>
            <h2>Sign in to your account</h2>
            <p className="auth-subtitle">
              Enter your details below to access your dashboard.
            </p>
          </div>

          {/* Teacher registration approval message */}
          {notice && (
            <div
              className="auth-success"
              role="status"
              style={{
                padding: "13px 15px",
                marginBottom: "18px",
                borderRadius: "10px",
                background: "#eaf8ef",
                color: "#247443",
                border: "1px solid #ccebd6",
                fontSize: "14px",
                lineHeight: "1.5"
              }}
            >
              {notice}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>

              <div className="auth-input-wrap">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-input-wrap">
                <LockKeyhole size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="auth-submit">
              Sign In
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </p>

          <Link to="/" className="back-home">
            <ArrowRight size={15} />
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
