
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
  BookOpenCheck,
  Download,
  ExternalLink,
  UserRound,
  Check
} from "lucide-react";

import { getCurrentUser, logoutUser, getUsers } from "../utils/auth";
import "../styles/StudentDashboard.css";

// LOCAL STORAGE HELPERS

const getStoredData = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isValidUrl = (url) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const studentId = user?.id || user?.email || "unknown-student";

  const progressKey = `lms_student_progress_${studentId}`;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedCourseId, setExpandedCourseId] = useState(null);

  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  // COMPLETED LESSONS

  const [progress, setProgress] = useState(() =>
    getStoredData(progressKey)
  );

  // LOAD TEACHER DATA

  const teachers = useMemo(
    () => getUsers().filter((item) => item.role === "teacher"),
    []
  );

  useEffect(() => {
    const allCourses = [];
    const allClasses = [];
    const allAssignments = [];
    const allAttendance = [];

    teachers.forEach((teacher) => {
      const teacherId = teacher.id || teacher.email;

      const teacherCourses = getStoredData(
        `lms_courses_${teacherId}`
      );

      const teacherClasses = getStoredData(
        `lms_classes_${teacherId}`
      );

      const teacherAssignments = getStoredData(
        `lms_assignments_${teacherId}`
      );

      const teacherAttendance = getStoredData(
        `lms_attendance_${teacherId}`
      );

      teacherCourses.forEach((course) => {
        allCourses.push({
          ...course,
          teacherId,
          teacherName: teacher.name || "Teacher"
        });
      });

      teacherClasses.forEach((item) => {
        allClasses.push({
          ...item,
          teacherId,
          teacherName: teacher.name || "Teacher"
        });
      });

      teacherAssignments.forEach((item) => {
        allAssignments.push({
          ...item,
          teacherId,
          teacherName: teacher.name || "Teacher"
        });
      });

      teacherAttendance.forEach((record) => {
        allAttendance.push({
          ...record,
          teacherId
        });
      });
    });

    setCourses(allCourses);
    setClasses(allClasses);
    setAssignments(allAssignments);
    setAttendanceRecords(allAttendance);
  }, [teachers]);

  // SAVE STUDENT PROGRESS

  useEffect(() => {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }, [progress, progressKey]);

  // APPROVED COURSES ONLY

  const enrolledCourses = useMemo(
    () =>
      courses.filter(
        (course) => (course.status || "pending") === "approved"
      ),
    [courses]
  );

  const approvedCourseIds = useMemo(
    () => new Set(enrolledCourses.map((course) => course.id)),
    [enrolledCourses]
  );

  // SHOW CLASSES AND ASSIGNMENTS ONLY FOR APPROVED COURSES

  const studentClasses = useMemo(
    () =>
      classes.filter((item) => approvedCourseIds.has(item.courseId)),
    [classes, approvedCourseIds]
  );

  const studentAssignments = useMemo(
    () =>
      assignments.filter((item) => approvedCourseIds.has(item.courseId)),
    [assignments, approvedCourseIds]
  );

  // NAVIGATION

  const sidebarLinks = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "courses", label: "My Courses", icon: BookOpen },
    { id: "classes", label: "My Classes", icon: CalendarDays },
    { id: "assignments", label: "Assignments", icon: FileText },
    { id: "attendance", label: "My Attendance", icon: ClipboardList },
    { id: "progress", label: "My Progress", icon: ChartNoAxesColumn },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  const openSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setSearchTerm("");
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  // COURSE HELPERS

  const getCourseName = (courseId) =>
    enrolledCourses.find((course) => course.id === courseId)?.title ||
    "Course";

  const getCourseLessons = (course) =>
    Array.isArray(course.lessons) ? course.lessons : [];

  const getCompletedLessonIds = (courseId) => {
    const record = progress.find(
      (item) => item.courseId === courseId
    );

    return Array.isArray(record?.completedLessonIds)
      ? record.completedLessonIds
      : [];
  };

  const isLessonCompleted = (courseId, lessonId) =>
    getCompletedLessonIds(courseId).includes(lessonId);

  // REAL COURSE PROGRESS BASED ON COMPLETED LESSONS

  const getCourseProgress = (course) => {
    const lessons = getCourseLessons(course);

    if (lessons.length === 0) return 0;

    const completedIds = getCompletedLessonIds(course.id);

    const completedCount = lessons.filter((lesson) =>
      completedIds.includes(lesson.id)
    ).length;

    return Math.round((completedCount / lessons.length) * 100);
  };

  const completedCourses = enrolledCourses.filter((course) => {
    const lessons = getCourseLessons(course);

    return (
      lessons.length > 0 &&
      getCourseProgress(course) === 100
    );
  });

  const totalProgress = enrolledCourses.length
    ? Math.round(
        enrolledCourses.reduce(
          (total, course) => total + getCourseProgress(course),
          0
        ) / enrolledCourses.length
      )
    : 0;

  // MARK LESSON COMPLETE / INCOMPLETE

  const toggleLessonCompletion = (courseId, lessonId) => {
    setProgress((previous) => {
      const existing = previous.find(
        (item) => item.courseId === courseId
      );

      const currentIds = existing?.completedLessonIds || [];

      const updatedIds = currentIds.includes(lessonId)
        ? currentIds.filter((id) => id !== lessonId)
        : [...currentIds, lessonId];

      const updatedRecord = {
        courseId,
        completedLessonIds: updatedIds,
        updatedAt: new Date().toISOString()
      };

      if (existing) {
        return previous.map((item) =>
          item.courseId === courseId ? updatedRecord : item
        );
      }

      return [...previous, updatedRecord];
    });
  };

  // SEARCH FILTERS

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredCourses = enrolledCourses.filter((course) =>
    `${course.title || ""} ${course.category || ""} ${
      course.teacherName || ""
    }`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const filteredClasses = studentClasses.filter((item) =>
    `${item.title || ""} ${getCourseName(item.courseId)} ${
      item.teacherName || ""
    }`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const filteredAssignments = studentAssignments.filter((item) =>
    `${item.title || ""} ${getCourseName(item.courseId)} ${
      item.teacherName || ""
    }`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  // DATE HELPERS

  const formatDate = (date) => {
    if (!date) return "Date not available";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const upcomingClasses = studentClasses
    .filter((item) => item.date >= getToday())
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    );

  const upcomingAssignments = studentAssignments
    .filter((item) => item.dueDate >= getToday())
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // ATTENDANCE

  const studentAttendance = attendanceRecords
    .filter((record) => approvedCourseIds.has(record.courseId))
    .map((record) => {
      const studentRecord = (record.students || []).find(
        (item) =>
          item.id === studentId ||
          item.email?.toLowerCase() === user?.email?.toLowerCase()
      );

      if (!studentRecord) return null;

      return {
        ...record,
        studentStatus: studentRecord.status,
        courseName: getCourseName(record.courseId)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date));

  const presentCount = studentAttendance.filter(
    (item) => item.studentStatus === "present"
  ).length;

  const absentCount = studentAttendance.filter(
    (item) => item.studentStatus === "absent"
  ).length;

  const lateCount = studentAttendance.filter(
    (item) => item.studentStatus === "late"
  ).length;

  const attendancePercentage = studentAttendance.length
    ? Math.round(
        (presentCount / studentAttendance.length) * 100
      )
    : 0;

  // PAGE TITLE

  const currentSection =
    sidebarLinks.find((link) => link.id === activeSection)?.label ||
    "Student Dashboard";

  if (!user || user.role !== "student") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}

      <aside
        className={`student-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="student-brand">
          <span className="student-brand-icon">
            <GraduationCap size={24} />
          </span>

          <span>lms-ngitl</span>

          <button
            type="button"
            className="student-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU</p>

          {sidebarLinks.slice(0, 6).map((link) => {
            const Icon = link.icon;

            return (
              <button
                type="button"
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

          {sidebarLinks.slice(6).map((link) => {
            const Icon = link.icon;

            return (
              <button
                type="button"
                key={link.id}
                className={`sidebar-link ${
                  activeSection === link.id ? "active" : ""
                }`}
                onClick={() => openSection(link.id)}
              >
                <Icon size={19} />
                {link.label}
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <GraduationCap size={24} />
            <h4>Keep Learning!</h4>
            <p>Every lesson brings you closer to your goals.</p>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="student-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* MAIN CONTENT */}

      <main className="student-main">

        {/* TOPBAR */}

        <header className="student-topbar">
          <div className="student-page-title">
            <button
              type="button"
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2>{currentSection}</h2>
              <p>Manage your learning journey</p>
            </div>
          </div>

          <div className="student-top-actions">
            <div className="student-search-box">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <button
              type="button"
              className="student-icon-btn notification-btn"
              aria-label="Notifications"
            >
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
                    Continue your lessons, watch course videos, and
                    achieve your learning goals.
                  </p>

                  <button
                    type="button"
                    className="welcome-button"
                    onClick={() => openSection("courses")}
                  >
                    Explore My Courses
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="welcome-illustration">
                  <GraduationCap size={100} strokeWidth={1.2} />
                  <span className="illustration-circle circle-one" />
                  <span className="illustration-circle circle-two" />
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
                    <h2>{enrolledCourses.length}</h2>
                    <small>Approved courses</small>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon purple-bg">
                    <CheckCircle2 size={22} />
                  </div>

                  <div>
                    <span>Completed Courses</span>
                    <h2>{completedCourses.length}</h2>
                    <small>Successfully completed</small>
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
                    <small>Based on completed lessons</small>
                  </div>
                </div>
              </section>

              {/* CONTINUE LEARNING */}

              <section className="student-section">
                <div className="student-section-heading">
                  <div>
                    <h2>Continue Learning</h2>
                    <p>Pick up where you left off.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSection("courses")}
                  >
                    View All <ArrowRight size={16} />
                  </button>
                </div>

                {enrolledCourses.length === 0 ? (
                  <div className="student-empty-state">
                    <BookOpen size={38} />
                    <h3>No approved courses available</h3>
                    <p>
                      Courses will appear here after your teachers
                      submit them and the admin approves them.
                    </p>
                  </div>
                ) : (
                  <div className="student-course-grid">
                    {enrolledCourses.slice(0, 3).map((course) => {
                      const percentage = getCourseProgress(course);
                      const lessons = getCourseLessons(course);

                      return (
                        <article
                          className="student-course-card"
                          key={course.id}
                        >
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
                              <span
                                style={{ width: `${percentage}%` }}
                              />
                            </div>

                            <div className="course-card-footer">
                              <span>{lessons.length} Lessons</span>

                              <button
                                type="button"
                                onClick={() => {
                                  setExpandedCourseId(course.id);
                                  openSection("courses");
                                }}
                              >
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

                          {isValidUrl(item.meetingLink) && (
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
                          <span className="activity-dot" />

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

          {/* MY COURSES AND LESSONS */}

          {activeSection === "courses" && (
            <section className="student-section">
              <div className="student-section-heading">
                <div>
                  <h2>My Courses</h2>
                  <p>
                    Access your approved courses, lessons, videos,
                    and study materials.
                  </p>
                </div>

                <BookOpen size={22} />
              </div>

              {filteredCourses.length === 0 ? (
                <div className="student-empty-state">
                  <BookOpen size={38} />
                  <h3>No courses found</h3>
                  <p>
                    No approved courses match your search.
                  </p>
                </div>
              ) : (
                <div className="student-course-grid">
                  {filteredCourses.map((course) => {
                    const lessons = getCourseLessons(course);
                    const percentage = getCourseProgress(course);
                    const isExpanded =
                      expandedCourseId === course.id;

                    return (
                      <article
                        className="student-course-card"
                        key={course.id}
                      >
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

                          <p>
                            {course.description ||
                              "No course description available."}
                          </p>

                          <div className="course-progress-info">
                            <span>Course Progress</span>
                            <strong>{percentage}%</strong>
                          </div>

                          <div className="course-progress-bar">
                            <span
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <div className="course-card-footer">
                            <span>
                              {lessons.length}{" "}
                              {lessons.length === 1 ? "Lesson" : "Lessons"}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCourseId(
                                  isExpanded ? null : course.id
                                )
                              }
                            >
                              <BookOpen size={17} />
                              {isExpanded ? "Hide Lessons" : "View Lessons"}
                            </button>
                          </div>

                          {/* LESSONS */}

                          {isExpanded && (
                            <div
                              className="student-course-lessons"
                              style={{
                                marginTop: "18px",
                                borderTop: "1px solid #e5e7eb",
                                paddingTop: "16px"
                              }}
                            >
                              <h4 style={{ marginBottom: "12px" }}>
                                Course Content
                              </h4>

                              {lessons.length === 0 ? (
                                <p className="student-empty-small">
                                  Your teacher has not added any lessons
                                  to this course yet.
                                </p>
                              ) : (
                                <div>
                                  {lessons.map((lesson, index) => {
                                    const completed =
                                      isLessonCompleted(
                                        course.id,
                                        lesson.id
                                      );

                                    return (
                                      <div
                                        key={lesson.id}
                                        className="student-lesson-item"
                                        style={{
                                          padding: "13px",
                                          marginBottom: "10px",
                                          border: "1px solid #e5e7eb",
                                          borderRadius: "10px",
                                          background: completed
                                            ? "#f0fdf4"
                                            : "#ffffff"
                                        }}
                                      >
                                        <div
                                          style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "10px"
                                          }}
                                        >
                                          <div>
                                            <strong>
                                              {index + 1}. {lesson.title}
                                            </strong>

                                            <p
                                              style={{
                                                margin: "5px 0",
                                                fontSize: "13px",
                                                color: "#64748b"
                                              }}
                                            >
                                              {lesson.duration ||
                                                "Duration not specified"}
                                            </p>
                                          </div>

                                          {completed && (
                                            <span
                                              style={{
                                                color: "#16a34a",
                                                fontSize: "12px",
                                                fontWeight: 600
                                              }}
                                            >
                                              <CheckCircle2
                                                size={16}
                                                style={{
                                                  display: "inline",
                                                  verticalAlign: "middle"
                                                }}
                                              />{" "}
                                              Completed
                                            </span>
                                          )}
                                        </div>

                                        {lesson.description && (
                                          <p
                                            style={{
                                              fontSize: "13px",
                                              color: "#64748b",
                                              margin: "8px 0"
                                            }}
                                          >
                                            {lesson.description}
                                          </p>
                                        )}

                                        <div
                                          style={{
                                            display: "flex",
                                            flexWrap: "wrap",
                                            gap: "10px",
                                            marginTop: "10px"
                                          }}
                                        >
                                          {isValidUrl(lesson.videoUrl) && (
                                            <a
                                              href={lesson.videoUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="student-lesson-link"
                                            >
                                              <PlayCircle size={16} />
                                              Watch Video
                                              <ExternalLink size={13} />
                                            </a>
                                          )}

                                          {isValidUrl(lesson.materialUrl) && (
                                            <a
                                              href={lesson.materialUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="student-lesson-link"
                                            >
                                              <Download size={16} />
                                              Study Material
                                              <ExternalLink size={13} />
                                            </a>
                                          )}
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            toggleLessonCompletion(
                                              course.id,
                                              lesson.id
                                            )
                                          }
                                          style={{
                                            marginTop: "12px",
                                            padding: "8px 12px",
                                            border: "1px solid #16a34a",
                                            borderRadius: "7px",
                                            background: completed
                                              ? "#ffffff"
                                              : "#16a34a",
                                            color: completed
                                              ? "#15803d"
                                              : "#ffffff",
                                            cursor: "pointer",
                                            fontSize: "13px",
                                            fontWeight: 600
                                          }}
                                        >
                                          {completed ? (
                                            <>
                                              <Check size={14} />
                                              Mark as Incomplete
                                            </>
                                          ) : (
                                            <>
                                              <CheckCircle2 size={14} />
                                              Mark as Completed
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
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
                  <p>
                    View live sessions scheduled for your approved courses.
                  </p>
                </div>

                <Video size={22} />
              </div>

              {filteredClasses.length === 0 ? (
                <div className="student-empty-state">
                  <CalendarDays size={38} />
                  <h3>No classes available</h3>
                  <p>
                    Your teachers' scheduled classes will appear here.
                  </p>
                </div>
              ) : (
                <div className="student-data-list">
                  {filteredClasses.map((item) => (
                    <article
                      className="student-data-card"
                      key={item.id}
                    >
                      <div className="student-data-icon">
                        <Video size={23} />
                      </div>

                      <div className="student-data-info">
                        <h3>{item.title}</h3>
                        <p>{getCourseName(item.courseId)}</p>

                        <span>
                          {formatDate(item.date)} · {item.time}
                        </span>

                        <small>
                          Instructor: {item.teacherName}
                        </small>

                        {item.duration && (
                          <small>Duration: {item.duration}</small>
                        )}
                      </div>

                      {isValidUrl(item.meetingLink) && (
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
                  <p>
                    View assignment instructions and submission deadlines.
                  </p>
                </div>

                <ClipboardList size={22} />
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="student-empty-state">
                  <FileText size={38} />
                  <h3>No assignments available</h3>
                  <p>
                    Assignments created for your courses will appear here.
                  </p>
                </div>
              ) : (
                <div className="student-data-list">
                  {filteredAssignments.map((item) => (
                    <article
                      className="student-data-card"
                      key={item.id}
                    >
                      <div className="student-data-icon">
                        <FileText size={23} />
                      </div>

                      <div className="student-data-info">
                        <h3>{item.title}</h3>
                        <p>{getCourseName(item.courseId)}</p>

                        <span>
                          Due date: {formatDate(item.dueDate)}
                        </span>

                        <small>
                          {item.totalMarks || "—"} Marks
                        </small>

                        {item.description && (
                          <p>{item.description}</p>
                        )}
                      </div>

                      <span className="student-assignment-status">
                        <Clock size={15} /> Pending
                      </span>
                    </article>
                  ))}
                </div>
              )}

              <p
                style={{
                  marginTop: "16px",
                  color: "#64748b",
                  fontSize: "13px"
                }}
              >
                Assignment submission functionality will be added
                separately. Currently, this section displays assignment
                details and deadlines.
              </p>
            </section>
          )}

          {/* ATTENDANCE */}

          {activeSection === "attendance" && (
            <section className="student-section">
              <div className="student-section-heading">
                <div>
                  <h2>My Attendance</h2>
                  <p>
                    Review attendance records marked by your teachers.
                  </p>
                </div>

                <ClipboardList size={22} />
              </div>

              <div className="student-stats">
                <div className="student-stat-card">
                  <div className="stat-icon green-bg">
                    <CheckCircle2 size={22} />
                  </div>

                  <div>
                    <span>Present</span>
                    <h2>{presentCount}</h2>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon orange-bg">
                    <Clock3 size={22} />
                  </div>

                  <div>
                    <span>Late</span>
                    <h2>{lateCount}</h2>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon purple-bg">
                    <X size={22} />
                  </div>

                  <div>
                    <span>Absent</span>
                    <h2>{absentCount}</h2>
                  </div>
                </div>

                <div className="student-stat-card">
                  <div className="stat-icon blue-bg">
                    <ChartNoAxesColumn size={22} />
                  </div>

                  <div>
                    <span>Attendance</span>
                    <h2>{attendancePercentage}%</h2>
                  </div>
                </div>
              </div>

              {studentAttendance.length === 0 ? (
                <div className="student-empty-state">
                  <ClipboardList size={38} />
                  <h3>No attendance records yet</h3>
                  <p>
                    Your attendance will appear here after your teacher
                    marks it for your account.
                  </p>
                </div>
              ) : (
                <div className="student-data-list">
                  {studentAttendance.map((record, index) => (
                    <article
                      className="student-data-card"
                      key={`${record.id}-${record.date}-${index}`}
                    >
                      <div className="student-data-icon">
                        <CalendarDays size={23} />
                      </div>

                      <div className="student-data-info">
                        <h3>{record.courseName}</h3>
                        <p>{formatDate(record.date)}</p>
                      </div>

                      <span
                        className="student-assignment-status"
                        style={{
                          color:
                            record.studentStatus === "present"
                              ? "#15803d"
                              : record.studentStatus === "late"
                              ? "#b45309"
                              : "#dc2626"
                        }}
                      >
                        {record.studentStatus === "present" && (
                          <CheckCircle2 size={15} />
                        )}

                        {record.studentStatus === "late" && (
                          <Clock3 size={15} />
                        )}

                        {record.studentStatus === "absent" && (
                          <X size={15} />
                        )}

                        {record.studentStatus}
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
                  <p>
                    Track your progress based on completed lessons.
                  </p>
                </div>

                <ChartNoAxesColumn size={22} />
              </div>

              <div className="student-progress-overview">
                <div>
                  <span>Overall Progress</span>
                  <h2>{totalProgress}%</h2>
                  <p>
                    Average progress across approved courses
                  </p>
                </div>
              </div>

              <div className="student-progress-list">
                {enrolledCourses.map((course) => {
                  const lessons = getCourseLessons(course);
                  const percentage = getCourseProgress(course);
                  const completedCount = lessons.filter((lesson) =>
                    isLessonCompleted(course.id, lesson.id)
                  ).length;

                  return (
                    <div
                      className="student-progress-item"
                      key={course.id}
                    >
                      <div>
                        <h3>{course.title}</h3>

                        <span>
                          {completedCount} of {lessons.length} lessons
                          completed · {percentage}%
                        </span>
                      </div>

                      <div className="course-progress-bar">
                        <span
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      {lessons.length === 0 && (
                        <small>
                          Lessons have not been added by the teacher yet.
                        </small>
                      )}
                    </div>
                  );
                })}

                {enrolledCourses.length === 0 && (
                  <div className="student-empty-state">
                    No approved courses available yet.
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
                  <input
                    type="text"
                    value={user.name || ""}
                    readOnly
                  />
                </div>

                <div className="student-settings-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                  />
                </div>

                <div className="student-settings-field">
                  <label>Account Role</label>
                  <input
                    type="text"
                    value="Student"
                    readOnly
                  />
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
