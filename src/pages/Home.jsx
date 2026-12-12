
import { useState } from "react";
import {
  Search,
  Code,
  BriefcaseBusiness,
  Palette,
  FlaskConical,
  ArrowRight,
  Clock3,
  BookOpen,
  Users,
  Star,
  Mail,
  MapPin,
  Phone,
  GraduationCap
} from "lucide-react";

import "../styles/Home.css";

const departments = [
  {
    name: "Development & IT",
    courses: "16 Courses",
    description: "Programming, web development and software skills.",
    icon: Code
  },
  {
    name: "Business & Management",
    courses: "12 Courses",
    description: "Business strategy, leadership and management.",
    icon: BriefcaseBusiness
  },
  {
    name: "Design & Creative",
    courses: "13 Courses",
    description: "Graphic design, UI/UX and creative skills.",
    icon: Palette
  },
  {
    name: "Science & Technology",
    courses: "8 Courses",
    description: "Explore science, technology and innovation.",
    icon: FlaskConical
  }
];

const courses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    instructor: "John Williams",
    category: "Development & IT",
    duration: "12 Weeks",
    lessons: "45 Lessons",
    rating: "4.9",
    price: "₹2,499",
    level: "Beginner",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=700"
  },
  {
    id: 2,
    title: "UI/UX Design Fundamentals",
    instructor: "Sarah Johnson",
    category: "Design & Creative",
    duration: "8 Weeks",
    lessons: "32 Lessons",
    rating: "4.8",
    price: "₹1,999",
    level: "Beginner",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=700"
  },
  {
    id: 3,
    title: "Data Science with Python",
    instructor: "David Miller",
    category: "Science & Technology",
    duration: "10 Weeks",
    lessons: "38 Lessons",
    rating: "4.9",
    price: "₹2,999",
    level: "Intermediate",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=700"
  }
];

function Home() {
  const [search, setSearch] = useState("");

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="home-container hero-content">

          <div className="hero-text">
            <span className="hero-tag">
              YOUR JOURNEY TO SUCCESS STARTS HERE
            </span>

            <h1>
              Learn Today.
              <br />
              <span>Lead Tomorrow.</span>
            </h1>

            <p>
              Discover quality courses, learn from expert instructors
              and develop the skills you need to build your future.
            </p>

            <div className="hero-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search courses or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                onClick={() =>
                  document.getElementById("courses")?.scrollIntoView({
                    behavior: "smooth"
                  })
                }
              >
                Search
              </button>
            </div>

            <div className="popular-searches">
              <span>Popular Searches:</span>
              <p>Web Development, UI/UX Design, Python, Data Science</p>
            </div>

            <div className="trusted-info">
              <p>Learn. Grow. Achieve.</p>
              <div className="trusted-names">
                <span><GraduationCap size={17} /> Quality Education</span>
                <span><Users size={17} /> Expert Instructors</span>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000"
              alt="Students learning together"
            />

            <div className="hero-floating-card">
              <div className="floating-icon">
                <GraduationCap size={22} />
              </div>
              <div>
                <strong>Start Learning Today</strong>
                <span>Build your future with us</span>
              </div>
            </div>

            <div className="hero-student-card">
              <Users size={20} />
              <div>
                <strong>Learn Together</strong>
                <span>Grow with a learning community</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* PROMOTIONAL CARDS */}
      <section className="promo-section">
        <div className="home-container promo-grid">

          <div className="promo-card promo-student">
            <div>
              <h3>For Students</h3>
              <p>
                Discover new skills, explore courses and
                take the next step in your learning journey.
              </p>
              <a href="#courses">Explore Courses <ArrowRight size={15} /></a>
            </div>
            <GraduationCap className="promo-icon" size={85} />
          </div>

          <div className="promo-card promo-instructor">
            <div>
              <h3>For Instructors</h3>
              <p>
                Share your knowledge, create courses and
                inspire the next generation of learners.
              </p>
              <a href="/login">Start Teaching <ArrowRight size={15} /></a>
            </div>
            <BookOpen className="promo-icon" size={85} />
          </div>

        </div>
      </section>

      {/* DEPARTMENTS SECTION */}
      <section className="departments-section" id="departments">
        <div className="home-container">

          <div className="section-heading">
            <div>
              <span className="section-tag">EXPLORE OUR PROGRAMS</span>
              <h2>Popular Departments</h2>
              <p>Discover different learning areas and find your interest.</p>
            </div>

            <a href="#courses" className="view-link">
              Explore All <ArrowRight size={15} />
            </a>
          </div>

          <div className="department-grid">
            {departments.map((department, index) => {
              const Icon = department.icon;

              return (
                <div className="department-card" key={index}>
                  <div className="department-icon">
                    <Icon size={22} />
                  </div>

                  <h3>{department.name}</h3>
                  <span>{department.courses}</span>
                  <p>{department.description}</p>

                  <a href="#courses" aria-label={`Explore ${department.name}`}>
                    <ArrowRight size={19} />
                  </a>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* COURSES SECTION */}
      <section className="courses-section" id="courses">
        <div className="home-container">

          <div className="section-heading">
            <div>
              <span className="section-tag">LEARN SOMETHING NEW</span>
              <h2>Featured Courses</h2>
              <p>Explore our handpicked courses and upgrade your skills.</p>
            </div>

            <span className="course-count">
              {filteredCourses.length} Courses
            </span>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="course-grid">
              {filteredCourses.map((course) => (
                <div className="course-card" key={course.id}>

                  <div className="course-image">
                    <img src={course.image} alt={course.title} />
                    <span>{course.level}</span>
                  </div>

                  <div className="course-details">
                    <span className="course-category">
                      {course.category}
                    </span>

                    <h3>{course.title}</h3>

                    <p className="course-instructor">
                      By {course.instructor}
                    </p>

                    <div className="course-meta">
                      <span><Clock3 size={15} /> {course.duration}</span>
                      <span><BookOpen size={15} /> {course.lessons}</span>
                    </div>

                    <div className="course-bottom">
                      <div>
                        <strong>{course.price}</strong>
                        <span><Star size={14} fill="#f5b942" color="#f5b942" /> {course.rating}</span>
                      </div>

                      <a href="/login" aria-label={`Enroll in ${course.title}`}>
                        <ArrowRight size={18} />
                      </a>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="no-courses">
              <Search size={28} />
              <h3>No courses found</h3>
              <p>Try searching with another course name or category.</p>
            </div>
          )}

        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact-section" id="contact">
        <div className="home-container contact-container">

          <div className="contact-info">
            <span className="section-tag">GET IN TOUCH</span>
            <h2>Have Questions About Your Learning Journey?</h2>
            <p>
              We're here to help you find the right learning
              opportunities and answer your questions.
            </p>

            <div className="contact-detail">
              <Mail size={19} />
              <span>support@lms-ngitl.com</span>
            </div>

            <div className="contact-detail">
              <Phone size={19} />
              <span>Contact our learning support team</span>
            </div>

            <div className="contact-detail">
              <MapPin size={19} />
              <span>Learning Management Platform</span>
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you! This contact form is currently a UI demo.");
              e.target.reset();
            }}
          >
            <h3>Send Us a Message</h3>
            <p>Fill in the details below and we'll be happy to help.</p>

            <label>Your Name</label>
            <input type="text" placeholder="Enter your name" required />

            <label>Email Address</label>
            <input type="email" placeholder="Enter your email" required />

            <label>Subject</label>
            <input type="text" placeholder="What is your query about?" required />

            <label>Message</label>
            <textarea placeholder="Write your message..." rows="4" required />

            <button type="submit">
              Send Message <ArrowRight size={17} />
            </button>
          </form>

        </div>
      </section>

    </div>
  );
}

export default Home;
