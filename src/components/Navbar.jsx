
import { useState, useEffect } from "react";
import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleSectionClick = (sectionId) => {
    closeMenu();

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  useEffect(() => {
    if (location.pathname === "/" && location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;

      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }
  }, [location]);

  return (
    <header className="site-header">
      <div className="top-bar">
        <div className="nav-container top-bar-content">
          <span>✦ Learn something new. Build your future.</span>
          <span>Welcome to our Learning Platform</span>
        </div>
      </div>

      <nav className="navbar">
        <div className="nav-container navbar-content">

          <Link to="/" className="nav-logo" onClick={closeMenu}>
            <span className="logo-icon">L</span>
            <span className="logo-name">lms-ngitl</span>
          </Link>

          <div className={`nav-links ${menuOpen ? "active" : ""}`}>
            <Link to="/" onClick={closeMenu}>Home</Link>

            <button
              type="button"
              onClick={() => handleSectionClick("courses")}
            >
              Courses
            </button>

            <button
              type="button"
              onClick={() => handleSectionClick("departments")}
            >
              Departments
            </button>

            <button
              type="button"
              onClick={() => handleSectionClick("contact")}
            >
              Contact
            </button>
          </div>

          <div className="nav-actions">
            <Link to="/login" className="login-link" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="register-btn" onClick={closeMenu}>
              Register Now <span>→</span>
            </Link>
          </div>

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
