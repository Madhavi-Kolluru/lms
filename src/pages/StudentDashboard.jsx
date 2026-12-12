
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  CalendarDays,
  ChartNoAxesColumn,
  Settings,
  LogOut,
  Search,
  Bell,
  Clock3,
  ArrowRight,
  PlayCircle,
  CheckCircle2,
  Menu,
  X,
  FileText,
  Video,
  ClipboardList,
  ChevronRight,
  CircleCheck,
  Clock,
  BookOpenCheck
} from "lucide-react";

import { getCurrentUser, logoutUser, getUsers } from "../utils/auth";
import "../styles/StudentDashboard.css";

const getStoredData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");

  const studentId = user?.id || user?.email || "unknown-student";

  // Get all teachers
  const teachers = useMemo(() => {
    return getUsers().filter((item) => item.role === "teacher");
  }, []);

  // Get courses created by all teachers
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Student learning progress stored separately
  const progressKey = `lms_student_progress_${studentId}`;

  const [progress, setProgress] = useState(() => getStoredData(progressKey));

  useEffect(() => {
    const loadTeacherData = () => {
      const allCourses = [];
      const allClasses = [];
      const allAssignments = [];

      teachers.forEach((teacher) => {
        const teacherId = teacher.id || teacher.email;

        const teacherCourses = getStoredData(`lms_courses_${teacherId}`);
        const teacherClasses = getStoredData(`lms_classes_${teacherId}`);
        const teacherAssignments = getStoredData(`lms_assignments_${teacherId}`);

        teacherCourses.forEach((course) => {
          allCourses.push({
            ...course,
            teacherName: teacher.name
          });
        });

        teacherClasses.forEach((item) => {
          allClasses.push({
            ...item,
            teacherName: teacher.name
          });
        });

        teacherAssignments.forEach((item) => {
          allAssignments.push({
            ...item,
            teacherName: teacher.name
          });
        });
      });

      setCourses(allCourses);
      setClasses(allClasses);
      setAssignments(allAssignments);
    };

    loadTeacherData();
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }, [progress, progressKey]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const openSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setSearchTerm("");
  };

  const getCourseProgress = (courseId) => {
    return progress.find((item) => item.courseId === courseId)?.percentage || 0;
  };

  const updateProgress = (courseId) => {
    setProgress((previous) => {
      const existing = previous.find((item) => item.courseId === courseId);

      if (existing) {
        return previous.map((item) =>
          item.courseId === courseId
            ? {
                ...item,
                percentage: Math.min(item.percentage + 10, 100)
              }
            : item
        );
      }

      return [
        ...previous,
        {
          courseId,
          percentage: 10
        }
      ];
    });
  };

  const enrolledCourses = courses;

  const completedCourses = enrolledCourses.filter(
    (course) => getCourseProgress(course.id) === 100
  );

  const totalProgress = enrolledCourses.length
    ? Math.round(
        enrolledCourses.reduce(
          (total, course) => total + getCourseProgress(course.id),
          0
        ) / enrolledCourses.length
      )
    : 0;

  const filteredCourses = enrolledCourses.filter((course) =>
    `${course.title} ${course.category}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredClasses = classes.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAssignments = assignments.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCourseName = (courseId) => {
    return courses.find((course) => course.id === courseId)?.title || "Course";
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const upcomingClasses = classes
    .filter((item) => item.date >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const upcomingAssignments = assignments
    .filter((item) => item.dueDate >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const sidebarLinks = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "courses", label: "My Courses", icon: BookOpen },
    { id: "classes", label: "My Classes", icon: CalendarDays },
    { id: "assignments", label: "Assignments", icon: FileText },
    { id: "progress", label: "My Progress", icon: ChartNoAxesColumn },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  if (!user || user.role !== "student") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}

      <aside className={`student-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="student-brand">
          <span className="student-brand-icon">
            <GraduationCap size={24} />
          </span>
          <span>lms-ngitl</span>

          <button
            className="student-sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU</p>

          {sidebarLinks.slice(0, 5).map((link) => {
            const Icon = link.icon;

            return (
              <button
                key={link.id}
                className={`sidebar-link ${
                  activeSection === link.id ? "active" : ""
                }`}
                onClick={() => openSection(link.id)}
              >
                <Icon size={19} />
                {link.label}
                <ChevronRight size={15} />
              </button>
            );
          })}
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">ACCOUNT</p>

          <button
            className={`sidebar-link ${
              activeSection === "settings" ? "active" : ""
            }`}
            onClick={() => openSection("settings")}
          >
            <Settings size={19} />
            Settings
          </button>
        </div>

        <div className="sidebar-bottom">

          <div className="sidebar-help">
            <GraduationCap size={24} />
            <h4>Keep Learning!</h4>
            <p>Every lesson brings you closer to your goals.</p>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {sidebarOpen && (
        <div
          className="student-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}

      <main className="student-main">

        {/* TOPBAR */}

        <header className="student-topbar">

          <div className="student-page-title">

            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h2>Student Dashboard</h2>
              <p>Manage your learning journey</p>
            </div>

          </div>

          <div className="student-top-actions">

            <div className="student-search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <button className="student-icon-btn notification-btn">
              <Bell size={19} />
            </button>

            <div className="student-profile">

              <div className="student-avatar">
                {user.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div className="student-profile-info">
                <strong>{user.name}</strong>
                <span>Student</span>
              </div>

            </div>

          </div>

        </header>

        <div className="student-content">

          {/* OVERVIEW */}

          {activeSection === "overview" && (
            <>

              <section className="student-welcome">

                <div>
                  <span className="welcome-tag">
                    YOUR LEARNING SPACE
                  </span>

                  <h1>
                    Welcome back, {user.name?.split(" ")[0]}!
                  </h1>

                  <p>
                    Keep up the great work. Continue learning and
                    achieve your learning goals.
                  </p>

                  <button
                    className="welcome-button"
                    onClick={() => openSection("courses")}
                  >
                    Explore My Courses
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="welcome-illustration">
                  <GraduationCap size={100} strokeWidth={1.2} />
                  <span className="illustration-circle circle-one"></span>
                  <span className="illustration-circle circle-two"></span>
                </div>

              </section>

              {/* STATISTICS */}

              <section className="student-stats">

                <div className="student-stat-card">
                  <div className="stat-icon green-bg">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <span>Available Courses</span>
                    <h2>{courses.length}</h2>
                    <small>Courses from teachers</small>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon purple-bg">
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <span>Completed Courses</span>
                    <h2>{completedCourses.length}</h2>
                    <small>Keep it up!</small>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon orange-bg">
                    <Clock3 size={22} />
                  </div>
                  <div>
                    <span>Upcoming Classes</span>
                    <h2>{upcomingClasses.length}</h2>
                    <small>Scheduled sessions</small>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon blue-bg">
                    <GraduationCap size={22} />
                  </div>
                  <div>
                    <span>Overall Progress</span>
                    <h2>{totalProgress}%</h2>
                    <small>Across available courses</small>
                  </div>
                </div>

              </section>

              {/* RECENT COURSES */}

              <section className="student-section">

                <div className="student-section-heading">
                  <div>
                    <h2>Continue Learning</h2>
                    <p>Pick up where you left off.</p>
                  </div>

                  <button onClick={() => openSection("courses")}>
                    View All <ArrowRight size={16} />
                  </button>
                </div>

                {courses.length === 0 ? (
                  <div className="student-empty-state">
                    <BookOpen size={38} />
                    <h3>No courses available yet</h3>
                    <p>Courses created by your teachers will appear here.</p>
                  </div>
                ) : (
                  <div className="student-course-grid">

                    {courses.slice(0, 3).map((course) => {
                      const percentage = getCourseProgress(course.id);

                      return (
                        <article className="student-course-card" key={course.id}>

                          <div className="course-cover green">
                            <span>
                              <BookOpenCheck size={48} />
                            </span>
                            <span className="course-category">
                              {course.category || "General"}
                            </span>
                          </div>

                          <div className="course-details">

                            <h3>{course.title}</h3>

                            <p className="student-course-teacher">
                              Instructor: {course.teacherName}
                            </p>

                            <div className="course-progress-info">
                              <span>Progress</span>
                              <strong>{percentage}%</strong>
                            </div>

                            <div className="course-progress-bar">
                              <span style={{ width: `${percentage}%` }}></span>
                            </div>

                            <div className="course-card-footer">
                              <span>{course.level || "Course"}</span>

                              <button onClick={() => openSection("courses")}>
                                <PlayCircle size={18} />
                                Continue
                              </button>
                            </div>

                          </div>

                        </article>
                      );
                    })}

                  </div>
                )}

              </section>

              {/* UPCOMING CLASSES AND ASSIGNMENTS */}

              <section className="student-bottom-grid">

                <div className="student-panel">

                  <div className="student-section-heading">
                    <div>
                      <h2>Upcoming Classes</h2>
                      <p>Your learning schedule.</p>
                    </div>
                    <CalendarDays size={20} />
                  </div>

                  {upcomingClasses.length === 0 ? (
                    <div className="student-empty-small">
                      No upcoming classes scheduled.
                    </div>
                  ) : (
                    <div className="upcoming-list">

                      {upcomingClasses.slice(0, 4).map((item) => (
                        <div className="upcoming-item" key={item.id}>

                          <div className="class-date green">
                            <CalendarDays size={20} />
                          </div>

                          <div className="class-info">
                            <h4>{item.title}</h4>
                            <p>{item.teacherName}</p>
                            <span>
                              {formatDate(item.date)} · {item.time}
                            </span>
                          </div>

                          {item.meetingLink && (
                            <a
                              href={item.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="class-arrow"
                              aria-label="Join class"
                            >
                              <ArrowRight size={18} />
                            </a>
                          )}

                        </div>
                      ))}

                    </div>
                  )}

                </div>

                <div className="student-panel">

                  <div className="student-section-heading">
                    <div>
                      <h2>Upcoming Assignments</h2>
                      <p>Keep track of your deadlines.</p>
                    </div>
                    <FileText size={20} />
                  </div>

                  {upcomingAssignments.length === 0 ? (
                    <div className="student-empty-small">
                      No upcoming assignments.
                    </div>
                  ) : (
                    <div className="activity-list">

                      {upcomingAssignments.slice(0, 4).map((item) => (
                        <div className="activity-item" key={item.id}>
                          <span className="activity-dot"></span>

                          <div>
                            <h4>{item.title}</h4>
                            <p>{getCourseName(item.courseId)}</p>
                            <span>
                              Due: {formatDate(item.dueDate)}
                            </span>
                          </div>
                        </div>
                      ))}

                    </div>
                  )}

                </div>

              </section>

            </>
          )}

          {/* MY COURSES */}

          {activeSection === "courses" && (
            <section className="student-section">

              <div className="student-section-heading">
                <div>
                  <h2>My Courses</h2>
                  <p>Explore courses created by your teachers.</p>
                </div>
                <BookOpen size={22} />
              </div>

              {filteredCourses.length === 0 ? (
                <div className="student-empty-state">
                  <BookOpen size={38} />
                  <h3>No courses found</h3>
                  <p>Try another search or check again later.</p>
                </div>
              ) : (
                <div className="student-course-grid">

                  {filteredCourses.map((course) => {
                    const percentage = getCourseProgress(course.id);

                    return (
                      <article className="student-course-card" key={course.id}>

                        <div className="course-cover green">
                          <span>
                            <BookOpenCheck size={48} />
                          </span>
                          <span className="course-category">
                            {course.category || "General"}
                          </span>
                        </div>

                        <div className="course-details">
                          <h3>{course.title}</h3>

                          <p className="student-course-teacher">
                            Instructor: {course.teacherName}
                          </p>

                          <p>{course.description}</p>

                          <div className="course-progress-info">
                            <span>Progress</span>
                            <strong>{percentage}%</strong>
                          </div>

                          <div className="course-progress-bar">
                            <span style={{ width: `${percentage}%` }}></span>
                          </div>

                          <div className="course-card-footer">
                            <span>{course.duration || "Self-paced"}</span>

                            {percentage < 100 ? (
                              <button onClick={() => updateProgress(course.id)}>
                                <PlayCircle size={18} />
                                Continue
                              </button>
                            ) : (
                              <span>
                                <CircleCheck size={17} /> Completed
                              </span>
                            )}
                          </div>
                        </div>

                      </article>
                    );
                  })}

                </div>
              )}

            </section>
          )}

          {/* MY CLASSES */}

          {activeSection === "classes" && (
            <section className="student-section">

              <div className="student-section-heading">
                <div>
                  <h2>My Classes</h2>
                  <p>View the live sessions scheduled by your teachers.</p>
                </div>
                <Video size={22} />
              </div>

              {filteredClasses.length === 0 ? (
                <div className="student-empty-state">
                  <CalendarDays size={38} />
                  <h3>No classes available</h3>
                  <p>Your teachers' scheduled classes will appear here.</p>
                </div>
              ) : (
                <div className="student-data-list">

                  {filteredClasses.map((item) => (
                    <article className="student-data-card" key={item.id}>
                      <div className="student-data-icon">
                        <Video size={23} />
                      </div>

                      <div className="student-data-info">
                        <h3>{item.title}</h3>
                        <p>{getCourseName(item.courseId)}</p>
                        <span>
                          {formatDate(item.date)} · {item.time}
                        </span>
                        <small>Instructor: {item.teacherName}</small>
                      </div>

                      {item.meetingLink && (
                        <a
                          href={item.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="student-join-button"
                        >
                          Join Class <ArrowRight size={16} />
                        </a>
                      )}
                    </article>
                  ))}

                </div>
              )}

            </section>
          )}

          {/* ASSIGNMENTS */}

          {activeSection === "assignments" && (
            <section className="student-section">

              <div className="student-section-heading">
                <div>
                  <h2>My Assignments</h2>
                  <p>View assignment instructions and due dates.</p>
                </div>
                <ClipboardList size={22} />
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="student-empty-state">
                  <FileText size={38} />
                  <h3>No assignments available</h3>
                  <p>Assignments created by your teachers will appear here.</p>
                </div>
              ) : (
                <div className="student-data-list">

                  {filteredAssignments.map((item) => (
                    <article className="student-data-card" key={item.id}>
                      <div className="student-data-icon">
                        <FileText size={23} />
                      </div>

                      <div className="student-data-info">
                        <h3>{item.title}</h3>
                        <p>{getCourseName(item.courseId)}</p>
                        <span>
                          Due date: {formatDate(item.dueDate)}
                        </span>
                        <small>{item.totalMarks || "—"} Marks</small>
                      </div>

                      <span className="student-assignment-status">
                        <Clock size={15} /> Pending
                      </span>
                    </article>
                  ))}

                </div>
              )}

            </section>
          )}

          {/* PROGRESS */}

          {activeSection === "progress" && (
            <section className="student-section">

              <div className="student-section-heading">
                <div>
                  <h2>My Learning Progress</h2>
                  <p>Track your progress across all available courses.</p>
                </div>
                <ChartNoAxesColumn size={22} />
              </div>

              <div className="student-progress-overview">
                <div>
                  <span>Overall Progress</span>
                  <h2>{totalProgress}%</h2>
                  <p>Average progress across available courses</p>
                </div>
              </div>

              <div className="student-progress-list">

                {courses.map((course) => {
                  const percentage = getCourseProgress(course.id);

                  return (
                    <div className="student-progress-item" key={course.id}>
                      <div>
                        <h3>{course.title}</h3>
                        <span>{percentage}% completed</span>
                      </div>

                      <div className="course-progress-bar">
                        <span style={{ width: `${percentage}%` }}></span>
                      </div>
                    </div>
                  );
                })}

                {courses.length === 0 && (
                  <div className="student-empty-state">
                    No course progress available yet.
                  </div>
                )}

              </div>

            </section>
          )}

          {/* SETTINGS */}

          {activeSection === "settings" && (
            <section className="student-section">

              <div className="student-section-heading">
                <div>
                  <h2>Account Settings</h2>
                  <p>Your student account information.</p>
                </div>
                <Settings size={22} />
              </div>

              <div className="student-settings-card">
                <div className="student-settings-profile">
                  <div className="student-avatar large">
                    {user.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                  <div>
                    <h3>{user.name}</h3>
                    <p>Student Account</p>
                  </div>
                </div>

                <div className="student-settings-field">
                  <label>Full Name</label>
                  <input type="text" value={user.name || ""} readOnly />
                </div>

                <div className="student-settings-field">
                  <label>Email Address</label>
                  <input type="email" value={user.email || ""} readOnly />
                </div>

                <div className="student-settings-field">
                  <label>Account Role</label>
                  <input type="text" value="Student" readOnly />
                </div>

              </div>

            </section>
          )}

          <footer className="student-footer">
            © 2026 lms-ngitl. All rights reserved.
          </footer>

        </div>
      </main>

    </div>
  );
}
