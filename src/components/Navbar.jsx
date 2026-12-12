
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">

      {/* Top announcement bar */}
      <div className="top-bar">
        <div className="nav-container top-bar-content">
          <span>✦ Learn something new. Build your future.</span>
          <span>Welcome to our Learning Platform</span>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="navbar">
        <div className="nav-container navbar-content">

          {/* Logo */}
          <Link to="/" className="nav-logo" onClick={closeMenu}>
            <span className="logo-icon">L</span>
            <span className="logo-name">lms-ngitl</span>
          </Link>

          {/* Navigation Links */}
          <div className={`nav-links ${menuOpen ? "active" : ""}`}>
            <Link to="/" onClick={closeMenu}>Home</Link>
            <Link to="/#courses" onClick={closeMenu}>Courses</Link>
            <Link to="/#departments" onClick={closeMenu}>Departments</Link>
            <Link to="/#contact" onClick={closeMenu}>Contact</Link>
          </div>

          {/* Authentication */}
          <div className="nav-actions">
            <Link
              to="/login"
              className="login-link"
              onClick={closeMenu}
            >
              Login
            </Link>

            <Link
              to="/register"
              className="register-btn"
              onClick={closeMenu}
            >
              Register Now <span>→</span>
            </Link>
          </div>

          {/* Mobile Menu */}
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>

        </div>
      </nav>
    </header>
  );
}

export default Navbar;
