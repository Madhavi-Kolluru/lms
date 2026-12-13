
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">

      <div className="footer-container">

        {/* Brand Information */}
        <div className="footer-brand">
          
<a href="#home" className="footer-logo">
  <span className="footer-logo-icon">L</span>
  <span>lms-ngitl</span>
</a>


          <p>
            Empowering learners with quality education,
            expert instructors and flexible online learning
            experiences.
          </p>

          <div className="footer-socials">
            <a href="#facebook">f</a>
            <a href="#instagram">◎</a>
            <a href="#linkedin">in</a>
            <a href="#youtube">▶</a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <a href="#home">Home</a>
          <a href="#courses">Explore Courses</a>
          <a href="#departments">Departments</a>
          <a href="#contact">Contact Us</a>
        </div>

        {/* Learning */}
        <div className="footer-column">
          <h3>Learning</h3>
          <a href="#courses">Popular Courses</a>
          <a href="#courses">New Courses</a>
          <a href="#courses">Learning Paths</a>
          <a href="#courses">Student Resources</a>
        </div>

        {/* Support */}
        <div className="footer-column">
          <h3>Support</h3>
          <a href="#contact">Help Center</a>
          <a href="#contact">FAQs</a>
          <a href="#contact">Contact Support</a>
          <a href="/login">Student Login</a>
        </div>

        {/* Newsletter */}
        <div className="footer-newsletter">
          <h3>Stay Updated</h3>
          <p>
            Subscribe to receive updates about new
            courses and learning opportunities.
          </p>

          <form
            className="newsletter-form"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Newsletter subscription UI demo!");
            }}
          >
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
            <button type="submit">→</button>
          </form>
        </div>

      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="footer-container footer-bottom-content">
          <p>
            © {new Date().getFullYear()} lms-nextgen. All rights reserved.
          </p>

          <div>
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms & Conditions</a>
          </div>
        </div>
      </div>

    </footer>
  );
}

export default Footer;
