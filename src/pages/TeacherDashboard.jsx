
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardList,
  CalendarDays,
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  Clock,
  GraduationCap,
  Menu,
  X,
  Video,
  Pencil,
  Trash2,
  RotateCcw,
  Eye,
  FileText,
  ChevronRight,
  BookOpenCheck,
  Save,
  Home,
  CheckCircle2,
  Clock3,
  XCircle,
  PlayCircle,
  Link as LinkIcon,
  ExternalLink,
  Download
} from "lucide-react";

import {
  getCurrentUser,
  getUsers,
  logoutUser,
  updateUserProfile
} from "../utils/auth";

import TeacherAttendance from "./TeacherAttendance";
import "../styles/TeacherDashboard.css";

// LOCAL STORAGE HELPERS

const getStoredData = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const saveData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const createId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

// INITIAL FORMS

const initialCourseForm = {
  title: "",
  category: "",
  description: "",
  duration: "",
  level: "Beginner"
};

const initialClassForm = {
  title: "",
  courseId: "",
  date: "",
  time: "",
  duration: "",
  meetingLink: ""
};

const initialAssignmentForm = {
  title: "",
  courseId: "",
  description: "",
  dueDate: "",
  totalMarks: ""
};

const initialLessonForm = {
  title: "",
  description: "",
  videoUrl: "",
  materialUrl: "",
  duration: ""
};

const getCourseStatus = (course) => course.status || "pending";

// TEACHER DASHBOARD

export default function TeacherDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => getCurrentUser());

  const teacherId = user?.id || user?.email || "unknown-teacher";

  const courseKey = `lms_courses_${teacherId}`;
  const classKey = `lms_classes_${teacherId}`;
  const assignmentKey = `lms_assignments_${teacherId}`;
  const deletedKey = `lms_deleted_${teacherId}`;

  // DASHBOARD STATES

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [courses, setCourses] = useState(() => getStoredData(courseKey));
  const [classes, setClasses] = useState(() => getStoredData(classKey));
  const [assignments, setAssignments] = useState(() =>
    getStoredData(assignmentKey)
  );
  const [deletedItems, setDeletedItems] = useState(() =>
    getStoredData(deletedKey)
  );

  // MODAL STATES

  const [modalType, setModalType] = useState("");
  const [editingItem, setEditingItem] = useState(null);

  const [courseForm, setCourseForm] = useState(initialCourseForm);
  const [classForm, setClassForm] = useState(initialClassForm);
  const [assignmentForm, setAssignmentForm] = useState(initialAssignmentForm);
  const [lessonForm, setLessonForm] = useState(initialLessonForm);

  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [formError, setFormError] = useState("");

  // PROFILE SETTINGS

  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || "",
    email: user?.email || ""
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  // SIDEBAR LINKS

  const sidebarLinks = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "attendance", label: "Attendance", icon: ClipboardList },
    { id: "courses", label: "Manage Courses", icon: BookOpen },
    { id: "classes", label: "Live Classes", icon: CalendarDays },
    { id: "assignments", label: "Assignments", icon: FileText },
    { id: "students", label: "My Students", icon: Users },
    { id: "deleted", label: "Recently Deleted", icon: RotateCcw },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  // SAVE DATA TO LOCAL STORAGE

  useEffect(() => {
    saveData(courseKey, courses);
  }, [courseKey, courses]);

  useEffect(() => {
    saveData(classKey, classes);
  }, [classKey, classes]);

  useEffect(() => {
    saveData(assignmentKey, assignments);
  }, [assignmentKey, assignments]);

  useEffect(() => {
    saveData(deletedKey, deletedItems);
  }, [deletedKey, deletedItems]);

  useEffect(() => {
    if (user) {
      setSettingsForm({
        name: user.name || "",
        email: user.email || ""
      });
    }
  }, [user]);

  // STUDENTS

  const students = useMemo(
    () => getUsers().filter((item) => item.role === "student"),
    []
  );

  // COURSE COUNTS

  const pendingCourses = courses.filter(
    (course) => getCourseStatus(course) === "pending"
  );

  const approvedCourses = courses.filter(
    (course) => getCourseStatus(course) === "approved"
  );

  const rejectedCourses = courses.filter(
    (course) => getCourseStatus(course) === "rejected"
  );

  const availableCourses = approvedCourses;

  // SEARCH FILTERS

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredCourses = courses.filter((course) =>
    `${course.title || ""} ${course.category || ""} ${getCourseStatus(course)}`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const filteredClasses = classes.filter((item) =>
    `${item.title || ""} ${item.courseId || ""}`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const filteredAssignments = assignments.filter((item) =>
    `${item.title || ""} ${item.courseId || ""}`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  // HELPERS

  const getCourseName = (courseId) =>
    courses.find((course) => course.id === courseId)?.title ||
    "Course not found";

  const isCourseApproved = (courseId) =>
    courses.some(
      (course) =>
        course.id === courseId &&
        getCourseStatus(course) === "approved"
    );

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "Not scheduled";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const openSection = (section) => {
    setActiveSection(section);
    setSearchTerm("");
    setSidebarOpen(false);
    closeModal();
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  // COURSE STATUS BADGE

  const CourseStatus = ({ status }) => {
    if (status === "approved") {
      return (
        <span className="teacher-course-status approved">
          <CheckCircle2 size={14} /> Approved
        </span>
      );
    }

    if (status === "rejected") {
      return (
        <span className="teacher-course-status rejected">
          <XCircle size={14} /> Rejected
        </span>
      );
    }

    return (
      <span className="teacher-course-status pending">
        <Clock3 size={14} /> Pending Approval
      </span>
    );
  };

  // CLOSE MODALS

  const closeModal = () => {
    setModalType("");
    setEditingItem(null);
    setEditingLessonId(null);
    setSelectedCourseId("");
    setFormError("");

    setCourseForm(initialCourseForm);
    setClassForm(initialClassForm);
    setAssignmentForm(initialAssignmentForm);
    setLessonForm(initialLessonForm);
  };

  // COURSE CRUD

  const openCourseModal = (course = null) => {
    setEditingItem(course);
    setFormError("");

    setCourseForm(
      course
        ? {
            title: course.title || "",
            category: course.category || "",
            description: course.description || "",
            duration: course.duration || "",
            level: course.level || "Beginner"
          }
        : initialCourseForm
    );

    setModalType("course");
  };

  const handleCourseSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (editingItem) {
      // Editing course details requires admin approval again.
      setCourses((previous) =>
        previous.map((course) =>
          course.id === editingItem.id
            ? {
                ...course,
                ...courseForm,
                status: "pending",
                adminRemarks: "",
                updatedAt: new Date().toISOString()
              }
            : course
        )
      );
    } else {
      setCourses((previous) => [
        ...previous,
        {
          id: createId(),
          ...courseForm,
          lessons: [],
          status: "pending",
          teacherId,
          teacherName: user.name,
          teacherEmail: user.email,
          createdAt: new Date().toISOString()
        }
      ]);
    }

    closeModal();
  };

  // LESSON / VIDEO MANAGEMENT

  const openLessonModal = (course, lesson = null) => {
    setSelectedCourseId(course.id);
    setEditingLessonId(lesson?.id || null);
    setEditingItem(course);
    setFormError("");

    setLessonForm(
      lesson
        ? {
            title: lesson.title || "",
            description: lesson.description || "",
            videoUrl: lesson.videoUrl || "",
            materialUrl: lesson.materialUrl || "",
            duration: lesson.duration || ""
          }
        : initialLessonForm
    );

    setModalType("lesson");
  };

  const handleLessonSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!lessonForm.title.trim()) {
      setFormError("Please enter a lesson title.");
      return;
    }

    if (!lessonForm.videoUrl.trim() && !lessonForm.materialUrl.trim()) {
      setFormError("Add a video link or learning material link.");
      return;
    }

    const course = courses.find(
      (item) => item.id === selectedCourseId
    );

    if (!course) {
      setFormError("Course not found. Please try again.");
      return;
    }

    const currentLessons = Array.isArray(course.lessons)
      ? course.lessons
      : [];

    let updatedLessons;

    if (editingLessonId) {
      updatedLessons = currentLessons.map((lesson) =>
        lesson.id === editingLessonId
          ? {
              ...lesson,
              ...lessonForm,
              updatedAt: new Date().toISOString()
            }
          : lesson
      );
    } else {
      updatedLessons = [
        ...currentLessons,
        {
          id: createId(),
          ...lessonForm,
          createdAt: new Date().toISOString()
        }
      ];
    }

    setCourses((previous) =>
      previous.map((item) =>
        item.id === selectedCourseId
          ? {
              ...item,
              lessons: updatedLessons
            }
          : item
      )
    );

    closeModal();
  };

  const deleteLesson = (courseId, lessonId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lesson?"
    );

    if (!confirmed) return;

    setCourses((previous) =>
      previous.map((course) =>
        course.id === courseId
          ? {
              ...course,
              lessons: (course.lessons || []).filter(
                (lesson) => lesson.id !== lessonId
              )
            }
          : course
      )
    );
  };

  // LIVE CLASS CRUD

  const openClassModal = (item = null) => {
    setEditingItem(item);
    setFormError("");

    setClassForm(
      item
        ? {
            title: item.title || "",
            courseId: item.courseId || "",
            date: item.date || "",
            time: item.time || "",
            duration: item.duration || "",
            meetingLink: item.meetingLink || ""
          }
        : initialClassForm
    );

    setModalType("class");
  };

  const handleClassSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!isCourseApproved(classForm.courseId)) {
      setFormError("Please select an approved course.");
      return;
    }

    if (editingItem) {
      setClasses((previous) =>
        previous.map((item) =>
          item.id === editingItem.id
            ? { ...item, ...classForm }
            : item
        )
      );
    } else {
      setClasses((previous) => [
        ...previous,
        {
          id: createId(),
          ...classForm,
          createdAt: new Date().toISOString()
        }
      ]);
    }

    closeModal();
  };

  // ASSIGNMENT CRUD

  const openAssignmentModal = (item = null) => {
    setEditingItem(item);
    setFormError("");

    setAssignmentForm(
      item
        ? {
            title: item.title || "",
            courseId: item.courseId || "",
            description: item.description || "",
            dueDate: item.dueDate || "",
            totalMarks: item.totalMarks || ""
          }
        : initialAssignmentForm
    );

    setModalType("assignment");
  };

  const handleAssignmentSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!isCourseApproved(assignmentForm.courseId)) {
      setFormError("Please select an approved course.");
      return;
    }

    if (editingItem) {
      setAssignments((previous) =>
        previous.map((item) =>
          item.id === editingItem.id
            ? { ...item, ...assignmentForm }
            : item
        )
      );
    } else {
      setAssignments((previous) => [
        ...previous,
        {
          id: createId(),
          ...assignmentForm,
          createdAt: new Date().toISOString()
        }
      ]);
    }

    closeModal();
  };

  // MOVE ITEMS TO RECENTLY DELETED

  const moveToDeleted = (type, item) => {
    const deletedItem = {
      ...item,
      itemType: type,
      deletedAt: new Date().toISOString()
    };

    if (type === "course") {
      setCourses((previous) =>
        previous.filter((course) => course.id !== item.id)
      );
    }

    if (type === "class") {
      setClasses((previous) =>
        previous.filter((classItem) => classItem.id !== item.id)
      );
    }

    if (type === "assignment") {
      setAssignments((previous) =>
        previous.filter((assignment) => assignment.id !== item.id)
      );
    }

    setDeletedItems((previous) => [...previous, deletedItem]);
  };

  // RESTORE DELETED ITEMS

  const restoreItem = (item) => {
    const restoredItem = { ...item };

    delete restoredItem.itemType;
    delete restoredItem.deletedAt;

    if (item.itemType === "course") {
      restoredItem.status = "pending";
      restoredItem.adminRemarks = "";

      setCourses((previous) => [...previous, restoredItem]);
    }

    if (item.itemType === "class") {
      setClasses((previous) => [...previous, restoredItem]);
    }

    if (item.itemType === "assignment") {
      setAssignments((previous) => [...previous, restoredItem]);
    }

    setDeletedItems((previous) =>
      previous.filter((deleted) => deleted.id !== item.id)
    );
  };

  // PERMANENT DELETE

  const permanentlyDelete = (item) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this item?"
    );

    if (!confirmed) return;

    setDeletedItems((previous) =>
      previous.filter((deleted) => deleted.id !== item.id)
    );
  };

  // UPDATE TEACHER PROFILE

  const handleSettingsSubmit = (event) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    try {
      const result = updateUserProfile(user.id, {
        name: settingsForm.name,
        email: settingsForm.email
      });

      if (result?.success === false) {
        setProfileError(result.message || "Unable to update profile.");
        return;
      }

      const updatedUser = result?.user || result;

      if (!updatedUser || !updatedUser.id) {
        setProfileError("Unable to update profile. Please try again.");
        return;
      }

      setUser(updatedUser);

      setSettingsForm({
        name: updatedUser.name || "",
        email: updatedUser.email || ""
      });

      setProfileMessage("Your profile has been updated successfully!");
    } catch (error) {
      setProfileError(
        error.message || "Something went wrong while updating your profile."
      );
    }
  };

  // AUTHENTICATION CHECK

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "teacher") {
    return <Navigate to="/login" replace />;
  }

  const currentSection =
    sidebarLinks.find((link) => link.id === activeSection)?.label ||
    "Dashboard";

  // RENDER

  return (
    <div className="teacher-dashboard">

      {/* SIDEBAR */}

      <aside
        className={`teacher-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="teacher-sidebar-header">
          <div className="teacher-logo">
            <div className="teacher-logo-icon">
              <GraduationCap size={25} />
            </div>

            <div>
              <h2>LMS NGITL</h2>
              <span>Teacher Portal</span>
            </div>
          </div>

          <button
            type="button"
            className="teacher-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="teacher-sidebar-profile">
          <div className="teacher-profile-avatar">
            {user.name?.charAt(0)?.toUpperCase() || "T"}
          </div>

          <div className="teacher-profile-details">
            <h3>{user.name || "Teacher"}</h3>
            <p>Teacher Account</p>
          </div>
        </div>

        <nav className="teacher-sidebar-nav">
          <p className="teacher-nav-heading">WORKSPACE</p>

          {sidebarLinks.map((link) => {
            const Icon = link.icon;

            return (
              <button
                type="button"
                key={link.id}
                className={`teacher-nav-link ${
                  activeSection === link.id ? "active" : ""
                }`}
                onClick={() => openSection(link.id)}
              >
                <Icon size={19} />
                <span>{link.label}</span>
                <ChevronRight className="teacher-nav-arrow" size={15} />
              </button>
            );
          })}
        </nav>

        <div className="teacher-sidebar-bottom">
          <button
            type="button"
            className="teacher-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="teacher-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* MAIN CONTENT */}

      <main className="teacher-main">

        {/* TOPBAR */}

        <header className="teacher-topbar">
          <div className="teacher-topbar-left">
            <button
              type="button"
              className="teacher-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div className="teacher-topbar-title">
              <h1>{currentSection}</h1>
              <p>Welcome back, {user.name || "Teacher"}!</p>
            </div>
          </div>

          <div className="teacher-topbar-right">
            <button
              type="button"
              className="teacher-home-button"
              onClick={() => navigate("/")}
            >
              <Home size={17} />
              Go to Home
            </button>

            <div className="teacher-search-box">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search here..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search current section"
              />
            </div>

            <button
              type="button"
              className="teacher-notification-button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="teacher-topbar-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "T"}
            </div>
          </div>
        </header>

        <div className="teacher-content">

          {/* OVERVIEW */}

          {activeSection === "overview" && (
            <section className="teacher-overview" id="overview">

              <div className="teacher-welcome-banner">
                <div className="teacher-welcome-content">
                  <span>TEACHER WORKSPACE</span>

                  <h2>
                    Good to see you, {user.name || "Teacher"}!
                  </h2>

                  <p>
                    Manage your courses, lessons, videos, live classes,
                    assignments, and students.
                  </p>
                </div>

                <div className="teacher-welcome-icon">
                  <GraduationCap size={78} />
                </div>
              </div>

              <div className="teacher-stats-grid">

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon">
                    <BookOpen size={23} />
                  </div>
                  <div>
                    <p>Total Courses</p>
                    <h3>{courses.length}</h3>
                    <span>Courses you created</span>
                  </div>
                </div>

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon">
                    <Clock3 size={23} />
                  </div>
                  <div>
                    <p>Pending Approval</p>
                    <h3>{pendingCourses.length}</h3>
                    <span>Waiting for admin review</span>
                  </div>
                </div>

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon">
                    <Users size={23} />
                  </div>
                  <div>
                    <p>Registered Students</p>
                    <h3>{students.length}</h3>
                    <span>Across the platform</span>
                  </div>
                </div>

                <div className="teacher-stat-card">
                  <div className="teacher-stat-icon">
                    <Video size={23} />
                  </div>
                  <div>
                    <p>Live Classes</p>
                    <h3>{classes.length}</h3>
                    <span>Scheduled classes</span>
                  </div>
                </div>

              </div>

              <div className="teacher-overview-panel teacher-approval-summary">
                <div className="teacher-panel-header">
                  <div>
                    <h2>Course Approval Status</h2>
                    <p>Track your course review progress.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSection("courses")}
                  >
                    Manage courses
                  </button>
                </div>

                <div className="teacher-approval-counts">
                  <div>
                    <span className="teacher-approval-dot pending-dot" />
                    <strong>{pendingCourses.length}</strong>
                    <span>Pending</span>
                  </div>

                  <div>
                    <span className="teacher-approval-dot approved-dot" />
                    <strong>{approvedCourses.length}</strong>
                    <span>Approved</span>
                  </div>

                  <div>
                    <span className="teacher-approval-dot rejected-dot" />
                    <strong>{rejectedCourses.length}</strong>
                    <span>Rejected</span>
                  </div>
                </div>
              </div>

              <div className="teacher-overview-grid">

                <div className="teacher-overview-panel">
                  <div className="teacher-panel-header">
                    <div>
                      <h2>Recent Courses</h2>
                      <p>Your recently created courses</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openSection("courses")}
                    >
                      View all
                    </button>
                  </div>

                  {courses.length === 0 ? (
                    <div className="teacher-empty-state">
                      <BookOpen size={35} />
                      <h3>No courses yet</h3>
                      <p>Create your first course to get started.</p>

                      <button
                        type="button"
                        onClick={() => openCourseModal()}
                      >
                        <Plus size={17} /> Add Course
                      </button>
                    </div>
                  ) : (
                    courses.slice(-4).reverse().map((course) => (
                      <div className="teacher-recent-row" key={course.id}>
                        <div className="teacher-recent-icon">
                          <BookOpenCheck size={21} />
                        </div>

                        <div className="teacher-recent-details">
                          <h4>{course.title}</h4>
                          <p>
                            {course.category || "General"} ·{" "}
                            {course.lessons?.length || 0} lessons
                          </p>
                        </div>

                        <CourseStatus status={getCourseStatus(course)} />
                      </div>
                    ))
                  )}
                </div>

                <div className="teacher-overview-panel">
                  <div className="teacher-panel-header">
                    <div>
                      <h2>Upcoming Live Classes</h2>
                      <p>Your scheduled sessions</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openSection("classes")}
                    >
                      View all
                    </button>
                  </div>

                  {classes.length === 0 ? (
                    <div className="teacher-empty-state">
                      <Video size={35} />
                      <h3>No live classes</h3>
                      <p>Your scheduled classes will appear here.</p>

                      <button
                        type="button"
                        onClick={() => openClassModal()}
                      >
                        <Plus size={17} /> Schedule Class
                      </button>
                    </div>
                  ) : (
                    classes.slice(-4).reverse().map((item) => (
                      <div className="teacher-recent-row" key={item.id}>
                        <div className="teacher-recent-icon">
                          <CalendarDays size={21} />
                        </div>

                        <div className="teacher-recent-details">
                          <h4>{item.title}</h4>
                          <p>
                            {formatDate(item.date)} ·{" "}
                            {item.time || "Time not set"}
                          </p>
                        </div>

                        <span>{item.duration || "—"}</span>
                      </div>
                    ))
                  )}
                </div>

              </div>

              <div className="teacher-quick-actions">
                <h2>Quick Actions</h2>

                <div className="teacher-quick-actions-grid">
                  <button
                    type="button"
                    onClick={() => openCourseModal()}
                  >
                    <Plus size={21} />
                    <span>Add New Course</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openClassModal()}
                  >
                    <Video size={21} />
                    <span>Schedule Live Class</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAssignmentModal()}
                  >
                    <FileText size={21} />
                    <span>Create Assignment</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openSection("attendance")}
                  >
                    <ClipboardList size={21} />
                    <span>Manage Attendance</span>
                  </button>
                </div>
              </div>

            </section>
          )}

          {/* ATTENDANCE */}

          {activeSection === "attendance" && (
            <section className="teacher-section" id="attendance">
              <TeacherAttendance courses={courses} />
            </section>
          )}

          {/* MANAGE COURSES AND LESSONS */}

          {activeSection === "courses" && (
            <section className="teacher-section" id="courses">

              <div className="teacher-section-heading">
                <div>
                  <h2>Manage Courses</h2>
                  <p>
                    Create courses and organize lessons, videos, and
                    learning materials.
                  </p>
                </div>

                <button
                  type="button"
                  className="teacher-primary-button"
                  onClick={() => openCourseModal()}
                >
                  <Plus size={18} /> Add New Course
                </button>
              </div>

              <div className="teacher-course-approval-info">
                <Clock3 size={19} />
                <p>
                  New courses and changes to course details require admin
                  approval. Lesson and video updates do not reset an
                  already approved course.
                </p>
              </div>

              <div className="teacher-section-summary">
                <span>{filteredCourses.length} courses found</span>
                <span>{approvedCourses.length} approved</span>
                <span>{pendingCourses.length} pending</span>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="teacher-empty-state">
                  <BookOpen size={40} />
                  <h3>No courses found</h3>
                  <p>Add a course or try another search.</p>

                  <button
                    type="button"
                    onClick={() => openCourseModal()}
                  >
                    <Plus size={17} /> Create Course
                  </button>
                </div>
              ) : (
                <div className="teacher-course-grid">

                  {filteredCourses.map((course) => {
                    const lessons = Array.isArray(course.lessons)
                      ? course.lessons
                      : [];

                    return (
                      <article
                        className="teacher-course-card"
                        key={course.id}
                      >
                        <div className="teacher-course-card-top">
                          <div className="teacher-course-icon">
                            <BookOpen size={25} />
                          </div>

                          <span>{course.level}</span>
                        </div>

                        <h3>{course.title}</h3>

                        <p className="teacher-course-description">
                          {course.description || "No description added."}
                        </p>

                        <div className="teacher-course-meta">
                          <span>{course.category || "General"}</span>
                          <span>
                            {course.duration || "Duration not set"}
                          </span>
                        </div>

                        <div className="teacher-course-status-row">
                          <CourseStatus status={getCourseStatus(course)} />
                        </div>

                        {course.adminRemarks && (
                          <div className="teacher-admin-remarks">
                            <strong>Admin feedback:</strong>
                            <p>{course.adminRemarks}</p>
                          </div>
                        )}

                        {/* LESSON SUMMARY */}

                        <div className="teacher-lesson-summary">
                          <div>
                            <BookOpenCheck size={18} />
                            <span>
                              {lessons.length}{" "}
                              {lessons.length === 1 ? "Lesson" : "Lessons"}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => openLessonModal(course)}
                          >
                            <Plus size={15} /> Add Lesson
                          </button>
                        </div>

                        {/* LESSON LIST */}

                        {lessons.length > 0 && (
                          <div className="teacher-lesson-list">
                            {lessons.map((lesson, index) => (
                              <div
                                className="teacher-lesson-item"
                                key={lesson.id}
                              >
                                <div className="teacher-lesson-number">
                                  {index + 1}
                                </div>

                                <div className="teacher-lesson-details">
                                  <h4>{lesson.title}</h4>
                                  <p>
                                    {lesson.duration || "Duration not set"}
                                  </p>

                                  <div className="teacher-lesson-links">
                                    {lesson.videoUrl && (
                                      <a
                                        href={lesson.videoUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        <PlayCircle size={13} /> Video
                                      </a>
                                    )}

                                    {lesson.materialUrl && (
                                      <a
                                        href={lesson.materialUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        <Download size={13} /> Material
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <div className="teacher-lesson-actions">
                                  <button
                                    type="button"
                                    title="Edit lesson"
                                    aria-label="Edit lesson"
                                    onClick={() =>
                                      openLessonModal(course, lesson)
                                    }
                                  >
                                    <Pencil size={14} />
                                  </button>

                                  <button
                                    type="button"
                                    title="Delete lesson"
                                    aria-label="Delete lesson"
                                    onClick={() =>
                                      deleteLesson(course.id, lesson.id)
                                    }
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {lessons.length === 0 && (
                          <p className="teacher-no-lessons">
                            No lessons added yet. Add videos or learning
                            materials for this course.
                          </p>
                        )}

                        <div className="teacher-card-actions">
                          <button
                            type="button"
                            onClick={() => openCourseModal(course)}
                          >
                            <Pencil size={16} /> Edit Course
                          </button>

                          <button
                            type="button"
                            className="teacher-delete-action"
                            onClick={() => moveToDeleted("course", course)}
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}

                </div>
              )}
            </section>
          )}

          {/* LIVE CLASSES */}

          {activeSection === "classes" && (
            <section className="teacher-section" id="classes">

              <div className="teacher-section-heading">
                <div>
                  <h2>Live Classes</h2>
                  <p>Schedule and manage your online classes.</p>
                </div>

                <button
                  type="button"
                  className="teacher-primary-button"
                  onClick={() => openClassModal()}
                  disabled={availableCourses.length === 0}
                >
                  <Plus size={18} /> Schedule Class
                </button>
              </div>

              {availableCourses.length === 0 && (
                <div className="teacher-course-approval-info">
                  <Clock3 size={19} />
                  <p>
                    You need at least one admin-approved course before
                    scheduling live classes.
                  </p>
                </div>
              )}

              <div className="teacher-section-summary">
                <span>{filteredClasses.length} live classes found</span>
              </div>

              {filteredClasses.length === 0 ? (
                <div className="teacher-empty-state">
                  <Video size={40} />
                  <h3>No live classes found</h3>
                  <p>Schedule a class to get started.</p>

                  <button
                    type="button"
                    onClick={() => openClassModal()}
                    disabled={availableCourses.length === 0}
                  >
                    <Plus size={17} /> Schedule Class
                  </button>
                </div>
              ) : (
                <div className="teacher-data-list">

                  {filteredClasses.map((item) => (
                    <article className="teacher-data-card" key={item.id}>
                      <div className="teacher-data-card-icon">
                        <Video size={25} />
                      </div>

                      <div className="teacher-data-card-content">
                        <h3>{item.title}</h3>
                        <p>{getCourseName(item.courseId)}</p>

                        <div className="teacher-data-meta">
                          <span>
                            <CalendarDays size={15} />
                            {formatDate(item.date)}
                          </span>

                          <span>
                            <Clock size={15} />
                            {item.time || "Time not set"}
                          </span>

                          <span>{item.duration || "Duration not set"}</span>
                        </div>
                      </div>

                      <div className="teacher-data-card-actions">
                        {item.meetingLink && (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="teacher-view-link"
                          >
                            <Eye size={16} /> Join
                          </a>
                        )}

                        <button
                          type="button"
                          aria-label="Edit live class"
                          onClick={() => openClassModal(item)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="teacher-delete-action"
                          aria-label="Delete live class"
                          onClick={() => moveToDeleted("class", item)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))}

                </div>
              )}
            </section>
          )}

          {/* ASSIGNMENTS */}

          {activeSection === "assignments" && (
            <section className="teacher-section" id="assignments">

              <div className="teacher-section-heading">
                <div>
                  <h2>Assignments</h2>
                  <p>Create and manage assignments for your courses.</p>
                </div>

                <button
                  type="button"
                  className="teacher-primary-button"
                  onClick={() => openAssignmentModal()}
                  disabled={availableCourses.length === 0}
                >
                  <Plus size={18} /> Create Assignment
                </button>
              </div>

              {availableCourses.length === 0 && (
                <div className="teacher-course-approval-info">
                  <Clock3 size={19} />
                  <p>
                    You need at least one admin-approved course before
                    creating assignments.
                  </p>
                </div>
              )}

              <div className="teacher-section-summary">
                <span>{filteredAssignments.length} assignments found</span>
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="teacher-empty-state">
                  <FileText size={40} />
                  <h3>No assignments found</h3>
                  <p>Create your first assignment.</p>

                  <button
                    type="button"
                    onClick={() => openAssignmentModal()}
                    disabled={availableCourses.length === 0}
                  >
                    <Plus size={17} /> Create Assignment
                  </button>
                </div>
              ) : (
                <div className="teacher-assignment-grid">

                  {filteredAssignments.map((item) => (
                    <article
                      className="teacher-assignment-card"
                      key={item.id}
                    >
                      <div className="teacher-assignment-card-header">
                        <div className="teacher-course-icon">
                          <FileText size={23} />
                        </div>

                        <span className="teacher-assignment-status">
                          Active
                        </span>
                      </div>

                      <h3>{item.title}</h3>

                      <p className="teacher-assignment-course">
                        {getCourseName(item.courseId)}
                      </p>

                      <div className="teacher-assignment-description">
                        {item.description ||
                          "No assignment instructions added."}
                      </div>

                      <div className="teacher-assignment-meta">
                        <span>
                          <CalendarDays size={15} />
                          Due: {formatDate(item.dueDate)}
                        </span>

                        <span>{item.totalMarks || "—"} Marks</span>
                      </div>

                      <div className="teacher-card-actions">
                        <button
                          type="button"
                          onClick={() => openAssignmentModal(item)}
                          disabled={!isCourseApproved(item.courseId)}
                        >
                          <Pencil size={16} /> Edit
                        </button>

                        <button
                          type="button"
                          className="teacher-delete-action"
                          onClick={() =>
                            moveToDeleted("assignment", item)
                          }
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </article>
                  ))}

                </div>
              )}
            </section>
          )}

          {/* STUDENTS */}

          {activeSection === "students" && (
            <section className="teacher-student-summary" id="students">

              <div className="teacher-student-summary-header">
                <div className="teacher-summary-icon">
                  <GraduationCap size={25} />
                </div>

                <div>
                  <h2>Your Learning Community</h2>
                  <p>
                    View registered student details and track the learning
                    community.
                  </p>
                </div>
              </div>

              <div className="teacher-student-summary-content">

                <div className="teacher-student-summary-card">
                  <Users size={22} />
                  <div>
                    <h3>{students.length}</h3>
                    <p>Total Registered Students</p>
                  </div>
                </div>

                <div className="teacher-student-summary-card">
                  <BookOpen size={22} />
                  <div>
                    <h3>{courses.length}</h3>
                    <p>Courses Created</p>
                  </div>
                </div>

              </div>

              <div className="teacher-student-summary-list">

                <div className="teacher-student-summary-list-header">
                  <h3>Registered Students</h3>
                  <span>{students.length} Students</span>
                </div>

                {students.length > 0 ? (
                  students.map((student) => (
                    <div
                      className="teacher-student-summary-row"
                      key={student.id}
                    >
                      <div className="teacher-student-avatar">
                        {student.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>

                      <div className="teacher-student-info">
                        <h4>{student.name || "Student"}</h4>
                        <p>{student.email}</p>
                      </div>

                      <span className="teacher-student-badge">
                        Student
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="teacher-student-empty">
                    No students have registered yet.
                  </p>
                )}

              </div>
            </section>
          )}

          {/* RECENTLY DELETED */}

          {activeSection === "deleted" && (
            <section className="teacher-section" id="deleted">

              <div className="teacher-section-heading">
                <div>
                  <h2>Recently Deleted</h2>
                  <p>
                    Restore deleted courses, classes, and assignments.
                  </p>
                </div>
              </div>

              {deletedItems.length === 0 ? (
                <div className="teacher-empty-state">
                  <RotateCcw size={40} />
                  <h3>Nothing here</h3>
                  <p>Deleted items will appear here.</p>
                </div>
              ) : (
                <div className="teacher-data-list">

                  {deletedItems.map((item) => (
                    <article
                      className="teacher-data-card"
                      key={item.id}
                    >
                      <div className="teacher-data-card-icon">
                        {item.itemType === "course" && (
                          <BookOpen size={24} />
                        )}

                        {item.itemType === "class" && (
                          <Video size={24} />
                        )}

                        {item.itemType === "assignment" && (
                          <FileText size={24} />
                        )}
                      </div>

                      <div className="teacher-data-card-content">
                        <h3>{item.title}</h3>
                        <p>
                          {item.itemType} · Deleted{" "}
                          {formatDate(item.deletedAt?.slice(0, 10))}
                        </p>
                      </div>

                      <div className="teacher-data-card-actions">
                        <button
                          type="button"
                          className="teacher-restore-button"
                          onClick={() => restoreItem(item)}
                        >
                          <RotateCcw size={16} /> Restore
                        </button>

                        <button
                          type="button"
                          className="teacher-delete-action"
                          aria-label="Permanently delete item"
                          onClick={() => permanentlyDelete(item)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))}

                </div>
              )}
            </section>
          )}

          {/* SETTINGS */}

          {activeSection === "settings" && (
            <section className="teacher-section" id="settings">

              <div className="teacher-section-heading">
                <div>
                  <h2>Account Settings</h2>
                  <p>View and manage your teacher profile details.</p>
                </div>
              </div>

              <form
                className="teacher-settings-form"
                onSubmit={handleSettingsSubmit}
              >

                <div className="teacher-settings-profile">
                  <div className="teacher-profile-avatar large">
                    {user.name?.charAt(0)?.toUpperCase() || "T"}
                  </div>

                  <div>
                    <h3>{user.name || "Teacher"}</h3>
                    <p>Teacher Account</p>
                  </div>
                </div>

                <label>
                  Full Name

                  <input
                    type="text"
                    value={settingsForm.name}
                    onChange={(event) =>
                      setSettingsForm((previous) => ({
                        ...previous,
                        name: event.target.value
                      }))
                    }
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label>
                  Email Address

                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(event) =>
                      setSettingsForm((previous) => ({
                        ...previous,
                        email: event.target.value
                      }))
                    }
                    placeholder="Enter your email address"
                    required
                  />
                </label>

                {profileMessage && (
                  <p className="teacher-profile-success" role="status">
                    {profileMessage}
                  </p>
                )}

                {profileError && (
                  <p className="teacher-profile-error" role="alert">
                    {profileError}
                  </p>
                )}

                <button
                  className="teacher-primary-button teacher-settings-submit"
                  type="submit"
                >
                  <Save size={17} />
                  Save Changes
                </button>

              </form>
            </section>
          )}

        </div>
      </main>

      {/* COURSE MODAL */}

      {modalType === "course" && (
        <div
          className="teacher-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="teacher-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingItem ? "Edit Course" : "Add New Course"}
                </h2>
                <p>
                  Your course details will be submitted for admin approval.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCourseSubmit}>

              <label>
                Course Title

                <input
                  type="text"
                  value={courseForm.title}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      title: event.target.value
                    })
                  }
                  placeholder="Enter course title"
                  required
                />
              </label>

              <label>
                Category

                <input
                  type="text"
                  value={courseForm.category}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      category: event.target.value
                    })
                  }
                  placeholder="e.g. Development"
                  required
                />
              </label>

              <label>
                Description

                <textarea
                  value={courseForm.description}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      description: event.target.value
                    })
                  }
                  placeholder="Describe your course"
                  rows="3"
                />
              </label>

              <label>
                Duration

                <input
                  type="text"
                  value={courseForm.duration}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      duration: event.target.value
                    })
                  }
                  placeholder="e.g. 6 weeks"
                />
              </label>

              <label>
                Course Level

                <select
                  value={courseForm.level}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      level: event.target.value
                    })
                  }
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </label>

              {formError && (
                <p className="teacher-profile-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="teacher-modal-actions">

                <button
                  type="button"
                  className="teacher-modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  className="teacher-primary-button"
                  type="submit"
                >
                  <Save size={17} />
                  {editingItem ? "Resubmit for Approval" : "Submit Course"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* LESSON MODAL */}

      {modalType === "lesson" && (
        <div
          className="teacher-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="teacher-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingLessonId ? "Edit Lesson" : "Add Course Lesson"}
                </h2>
                <p>
                  Course: {getCourseName(selectedCourseId)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleLessonSubmit}>

              <label>
                Lesson Title

                <input
                  type="text"
                  value={lessonForm.title}
                  onChange={(event) =>
                    setLessonForm({
                      ...lessonForm,
                      title: event.target.value
                    })
                  }
                  placeholder="e.g. Introduction to React"
                  required
                />
              </label>

              <label>
                Lesson Description

                <textarea
                  value={lessonForm.description}
                  onChange={(event) =>
                    setLessonForm({
                      ...lessonForm,
                      description: event.target.value
                    })
                  }
                  placeholder="Explain what students will learn"
                  rows="3"
                />
              </label>

              <label>
                Video URL

                <input
                  type="url"
                  value={lessonForm.videoUrl}
                  onChange={(event) =>
                    setLessonForm({
                      ...lessonForm,
                      videoUrl: event.target.value
                    })
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </label>

              <label>
                Learning Material URL

                <input
                  type="url"
                  value={lessonForm.materialUrl}
                  onChange={(event) =>
                    setLessonForm({
                      ...lessonForm,
                      materialUrl: event.target.value
                    })
                  }
                  placeholder="https://example.com/notes.pdf"
                />
              </label>

              <label>
                Lesson Duration

                <input
                  type="text"
                  value={lessonForm.duration}
                  onChange={(event) =>
                    setLessonForm({
                      ...lessonForm,
                      duration: event.target.value
                    })
                  }
                  placeholder="e.g. 25 minutes"
                />
              </label>

              <p className="teacher-lesson-form-hint">
                Add at least one video URL or learning material URL.
                You can add both.
              </p>

              {formError && (
                <p className="teacher-profile-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="teacher-modal-actions">

                <button
                  type="button"
                  className="teacher-modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  className="teacher-primary-button"
                  type="submit"
                >
                  <Save size={17} />
                  {editingLessonId ? "Update Lesson" : "Save Lesson"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIVE CLASS MODAL */}

      {modalType === "class" && (
        <div
          className="teacher-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="teacher-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingItem ? "Edit Live Class" : "Schedule Live Class"}
                </h2>
                <p>Provide the details for your online session.</p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleClassSubmit}>

              <label>
                Class Title

                <input
                  type="text"
                  value={classForm.title}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      title: event.target.value
                    })
                  }
                  placeholder="Enter class title"
                  required
                />
              </label>

              <label>
                Select Approved Course

                <select
                  value={classForm.courseId}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      courseId: event.target.value
                    })
                  }
                  required
                >
                  <option value="">Choose an approved course</option>

                  {availableCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Class Date

                <input
                  type="date"
                  value={classForm.date}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      date: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Class Time

                <input
                  type="time"
                  value={classForm.time}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      time: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Duration

                <input
                  type="text"
                  value={classForm.duration}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      duration: event.target.value
                    })
                  }
                  placeholder="e.g. 60 minutes"
                />
              </label>

              <label>
                Meeting Link

                <input
                  type="url"
                  value={classForm.meetingLink}
                  onChange={(event) =>
                    setClassForm({
                      ...classForm,
                      meetingLink: event.target.value
                    })
                  }
                  placeholder="https://..."
                />
              </label>

              {formError && (
                <p className="teacher-profile-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="teacher-modal-actions">

                <button
                  type="button"
                  className="teacher-modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  className="teacher-primary-button"
                  type="submit"
                  disabled={availableCourses.length === 0}
                >
                  <Save size={17} />
                  {editingItem ? "Update Class" : "Schedule Class"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGNMENT MODAL */}

      {modalType === "assignment" && (
        <div
          className="teacher-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="teacher-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingItem ? "Edit Assignment" : "Create Assignment"}
                </h2>
                <p>
                  Add assignment instructions and submission details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAssignmentSubmit}>

              <label>
                Assignment Title

                <input
                  type="text"
                  value={assignmentForm.title}
                  onChange={(event) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      title: event.target.value
                    })
                  }
                  placeholder="Enter assignment title"
                  required
                />
              </label>

              <label>
                Select Approved Course

                <select
                  value={assignmentForm.courseId}
                  onChange={(event) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      courseId: event.target.value
                    })
                  }
                  required
                >
                  <option value="">Choose an approved course</option>

                  {availableCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Instructions

                <textarea
                  value={assignmentForm.description}
                  onChange={(event) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      description: event.target.value
                    })
                  }
                  placeholder="Enter assignment instructions"
                  rows="4"
                />
              </label>

              <label>
                Submission Due Date

                <input
                  type="date"
                  value={assignmentForm.dueDate}
                  onChange={(event) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      dueDate: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Total Marks

                <input
                  type="number"
                  min="1"
                  value={assignmentForm.totalMarks}
                  onChange={(event) =>
                    setAssignmentForm({
                      ...assignmentForm,
                      totalMarks: event.target.value
                    })
                  }
                  placeholder="Enter total marks"
                  required
                />
              </label>

              {formError && (
                <p className="teacher-profile-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="teacher-modal-actions">

                <button
                  type="button"
                  className="teacher-modal-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  className="teacher-primary-button"
                  type="submit"
                  disabled={availableCourses.length === 0}
                >
                  <Save size={17} />
                  {editingItem ? "Update Assignment" : "Save Assignment"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
