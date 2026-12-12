
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound
} from "lucide-react";

import { registerUser } from "../utils/auth";
import "../styles/Auth.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");


const handleSubmit = (e) => {
  e.preventDefault();
  setError("");

  if (!form.name.trim()) {
    setError("Please enter your name.");
    return;
  }

  if (form.password.length < 6) {
    setError("Password must contain at least 6 characters.");
    return;
  }

  if (form.password !== form.confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  try {
    const user = registerUser({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role
    });

    if (user.role === "teacher") {
      navigate("/login", {
        state: {
          message:
            "Your teacher application has been submitted. You can log in after admin approval."
        }
      });
      return;
    }

    navigate(`/${user.role}/dashboard`);
  } catch (err) {
    setError(err.message);
  }
};


  return (
    <main className="auth-page">

      {/* Left Visual Section */}
      <section className="auth-visual">

        <Link to="/" className="auth-brand">
          <span className="brand-mark">
            <BookOpen size={22} />
          </span>
          lms-ngitl
        </Link>

        <div className="auth-visual-copy">

          <span className="auth-eyebrow">
            START YOUR JOURNEY
          </span>

          <h1>
            Learn more.
            <br />
            <em>Achieve more.</em>
          </h1>

          <p>
            Join our learning community and discover
            new opportunities to grow your skills.
          </p>

          <div className="auth-visual-note">
            <span className="note-dot"></span>
            Learn, teach and grow together.
          </div>

        </div>

        <span className="auth-visual-footer">
          A better way to learn, teach and grow.
        </span>

      </section>

      {/* Right Registration Form */}
      <section className="auth-form-side">

        <div className="auth-form-wrap">

          <div className="auth-mobile-brand">
            <span className="brand-mark">
              <BookOpen size={20} />
            </span>
            lms-ngitl
          </div>

          <span className="auth-eyebrow">
            CREATE YOUR ACCOUNT
          </span>

          <h2>Create an account</h2>

          <p className="auth-subtitle">
            Enter your details and choose how you want to use LMS.
          </p>

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            {/* Full Name */}
            <label htmlFor="register-name">
              Full name
            </label>

            <div className="auth-input-wrap">

              <UserRound size={18} />

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value
                  })
                }
                required
              />

            </div>

            {/* Email */}
            <label htmlFor="register-email">
              Email address
            </label>

            <div className="auth-input-wrap">

              <Mail size={18} />

              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value
                  })
                }
                required
              />

            </div>

            {/* Role Selection */}
            <label>
              Select your role
            </label>

            <div className="role-options">

              <label
                className={`role-option ${
                  form.role === "student" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={form.role === "student"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value
                    })
                  }
                />

                <span>Student</span>
              </label>

              <label
                className={`role-option ${
                  form.role === "teacher" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="teacher"
                  checked={form.role === "teacher"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value
                    })
                  }
                />

                <span>Teacher</span>
              </label>

            </div>

            {/* Password */}
            <label htmlFor="register-password">
              Password
            </label>

            <div className="auth-input-wrap">

              <LockKeyhole size={18} />

              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value
                  })
                }
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>

            </div>

            {/* Confirm Password */}
            <label htmlFor="confirm-password">
              Confirm password
            </label>

            <div className="auth-input-wrap">

              <LockKeyhole size={18} />

              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({
                    ...form,
                    confirmPassword: e.target.value
                  })
                }
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>

            </div>

            {/* Error Message */}
            {error && (
              <p className="auth-error">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              className="auth-submit"
              type="submit"
            >
              Create account
              <ArrowRight size={17} />
            </button>

          </form>

          {/* Login Link */}
          <p className="auth-switch">
            Already have an account?
            <Link to="/login">
              {" "}Sign in
            </Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to home
          </Link>

        </div>

      </section>

    </main>
  );
}
