
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  LogOut,
  Search,
  Menu,
  X,
  RefreshCw,
  TrendingUp,
  Eye,
  Archive,
  UserCheck,
  UserX,
  Trash2,
  RotateCcw,
  ShieldAlert
} from "lucide-react";

import {
  getCurrentUser,
  getUsers,
  getAdminActivity,
  addAdminActivity,
  updateUserStatus,
  permanentlyDeleteUser,
  logoutUser
} from "../utils/auth";

import "../styles/AdminDashboard.css";

const readStorage = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const getStatus = (item) => item.status || "active";

export default function Dashboard({ role }) {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [activeSection, setActiveSection] = useState("overview");
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activity, setActivity] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadDashboardData = () => {
    const allUsers = getUsers();
    setUsers(allUsers);

    const allCourses = [];

    allUsers
      .filter((item) => item.role === "teacher")
      .forEach((teacher) => {
        const teacherId = teacher.id || teacher.email;
        const teacherCourses = readStorage(`lms_courses_${teacherId}`);

        teacherCourses.forEach((course) => {
          allCourses.push({
            ...course,
            status: course.status || "approved",
            teacherId,
            teacherName: teacher.name,
            teacherEmail: teacher.email
          });
        });
      });

    setCourses(allCourses);
    setActivity(getAdminActivity());
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const students = users.filter((item) => item.role === "student");
  const teachers = users.filter((item) => item.role === "teacher");
  const archivedUsers = users.filter(
    (item) => getStatus(item) === "archived"
  );

  const pendingCourses = courses.filter(
    (course) => course.status === "pending"
  );
  const approvedCourses = courses.filter(
    (course) => course.status === "approved"
  );
  const rejectedCourses = courses.filter(
    (course) => course.status === "rejected"
  );

  const filteredUsers = useMemo(() => {
    const searchText = search.toLowerCase();

    return users.filter((item) => {
      const matchesSearch =
        item.name?.toLowerCase().includes(searchText) ||
        item.email?.toLowerCase().includes(searchText);

      let matchesSection = false;

      if (activeSection === "students") {
        matchesSection =
          item.role === "student" && getStatus(item) !== "archived";
      } else if (activeSection === "teachers") {
        matchesSection =
          item.role === "teacher" && getStatus(item) !== "archived";
      } else if (activeSection === "archived") {
        matchesSection = getStatus(item) === "archived";
      }

      const matchesStatus =
        statusFilter === "all" ||
        getStatus(item) === statusFilter;

      return (
        item.role !== "admin" &&
        matchesSection &&
        matchesSearch &&
        matchesStatus
      );
    });
  }, [users, search, activeSection, statusFilter]);

  const filteredCourses = courses.filter((course) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      course.title?.toLowerCase().includes(searchText) ||
      course.category?.toLowerCase().includes(searchText) ||
      course.teacherName?.toLowerCase().includes(searchText);

    if (activeSection === "approvals") {
      return course.status === "pending" && matchesSearch;
    }

    if (activeSection === "approved-courses") {
      return course.status === "approved" && matchesSearch;
    }

    return matchesSearch;
  });

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  if (role !== "admin") {
    return <Navigate to={`/${role}/dashboard`} replace />;
  }

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const updateCourseStatus = (course, status) => {
    const storageKey = `lms_courses_${course.teacherId}`;
    const teacherCourses = readStorage(storageKey);

    const updatedCourses = teacherCourses.map((item) =>
      item.id === course.id
        ? {
            ...item,
            status,
            reviewedAt: new Date().toISOString(),
            reviewedBy: user.id
          }
        : item
    );

    localStorage.setItem(storageKey, JSON.stringify(updatedCourses));

    addAdminActivity(
      status === "approved" ? "Course approved" : "Course rejected",
      `${course.title} submitted by ${course.teacherName} was ${status}.`
    );

    setSelectedCourse(null);
    loadDashboardData();
  };

  const handleUserStatus = (targetUser, status) => {
    const actionLabels = {
      active: "reactivate",
      inactive: "deactivate",
      suspended: "suspend",
      archived: "archive"
    };

    const reason = window.prompt(
      `Enter a reason to ${actionLabels[status]} ${targetUser.name}:`
    );

    if (reason === null) return;

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[status]} ${targetUser.name}?`
    );

    if (!confirmed) return;

    try {
      updateUserStatus(targetUser.id, status, reason);
      setSelectedUser(null);
      loadDashboardData();
      window.alert(`${targetUser.name}'s account is now ${status}.`);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const handlePermanentDelete = (targetUser) => {
    const confirmed = window.confirm(
      `Permanently delete ${targetUser.name} (${targetUser.email}) from registered users?\n\nThis cannot be undone. Historical course and attendance data will be retained.`
    );

    if (!confirmed) return;

    const reason = window.prompt(
      "Enter a reason for permanently deleting this account:"
    );

    if (reason === null) return;

    try {
      permanentlyDeleteUser(targetUser.id, reason);
      setSelectedUser(null);
      loadDashboardData();
      window.alert("The user account has been permanently deleted.");
    } catch (error) {
      window.alert(error.message);
    }
  };

  const navigationItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "students", label: "Students", icon: GraduationCap },
    { id: "teachers", label: "Teachers", icon: Users },
    {
      id: "archived",
      label: "Archived Users",
      icon: Archive,
      count: archivedUsers.length
    },
    {
      id: "approvals",
      label: "Course Approvals",
      icon: Clock,
      count: pendingCourses.length
    },
    {
      id: "approved-courses",
      label: "Approved Courses",
      icon: BookOpen
    },
    { id: "activity", label: "Activity Logs", icon: Activity }
  ];

  const sectionTitles = {
    overview: "Dashboard Overview",
    students: "Manage Students",
    teachers: "Manage Teachers",
    archived: "Archived Users",
    approvals: "Course Approvals",
    "approved-courses": "Approved Courses",
    activity: "Activity Logs"
  };

  const changeSection = (section) => {
    setActiveSection(section);
    setSearch("");
    setStatusFilter("all");
    setSidebarOpen(false);
    setSelectedCourse(null);
    setSelectedUser(null);
  };

  const StatCard = ({ title, value, description, icon: Icon, color }) => (
    <div className="admin-stat-card">
      <div className={`admin-stat-icon ${color}`}>
        <Icon size={23} />
      </div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>
    </div>
  );

  const renderUserActions = (item) => {
    const status = getStatus(item);

    return (
      <div className="admin-user-actions">
        <button
          className="admin-icon-button view"
          title="View user"
          onClick={() => setSelectedUser(item)}
        >
          <Eye size={16} />
        </button>

        {status === "active" ? (
          <>
            <button
              className="admin-icon-button warning"
              title="Deactivate account"
              onClick={() => handleUserStatus(item, "inactive")}
            >
              <UserX size={16} />
            </button>
            <button
              className="admin-icon-button reject"
              title="Suspend account"
              onClick={() => handleUserStatus(item, "suspended")}
            >
              <ShieldAlert size={16} />
            </button>
          </>
        ) : (
          <button
            className="admin-icon-button approve"
            title="Activate account"
            onClick={() => handleUserStatus(item, "active")}
          >
            <UserCheck size={16} />
          </button>
        )}

        {status !== "archived" && (
          <button
            className="admin-icon-button archive"
            title="Archive account"
            onClick={() => handleUserStatus(item, "archived")}
          >
            <Archive size={16} />
          </button>
        )}

        {status === "archived" && (
          <button
            className="admin-icon-button approve"
            title="Restore account"
            onClick={() => handleUserStatus(item, "active")}
          >
            <RotateCcw size={16} />
          </button>
        )}

        <button
          className="admin-icon-button reject"
          title="Permanently delete account"
          onClick={() => handlePermanentDelete(item)}
        >
          <Trash2 size={16} />
        </button>
      </div>
    );
  };

  const renderUserTable = () => (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Joined</th>
            <th>Account Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="admin-user-cell">
                  <div className="admin-avatar">
                    {item.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <strong>{item.name}</strong>
                </div>
              </td>
              <td>{item.email}</td>
              <td>
                <span className={`admin-role ${item.role}`}>
                  {item.role}
                </span>
              </td>
              <td>{formatDate(item.createdAt)}</td>
              <td>
                <span className={`admin-status ${getStatus(item)}`}>
                  {getStatus(item)}
                </span>
              </td>
              <td>{renderUserActions(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredUsers.length === 0 && (
        <div className="admin-empty-state">
          <Users size={35} />
          <h3>No users found</h3>
          <p>There are no matching accounts in this section.</p>
        </div>
      )}
    </div>
  );

  const renderCourseTable = () => (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Category</th>
            <th>Teacher</th>
            <th>Level</th>
            <th>Submitted</th>
            <th>Status</th>
            {activeSection === "approvals" && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {filteredCourses.map((course) => (
            <tr key={`${course.teacherId}-${course.id}`}>
              <td>
                <strong>{course.title}</strong>
                <small className="admin-table-subtitle">
                  {course.duration || "Duration not specified"}
                </small>
              </td>
              <td>{course.category || "General"}</td>
              <td>
                <strong>{course.teacherName}</strong>
                <small className="admin-table-subtitle">
                  {course.teacherEmail}
                </small>
              </td>
              <td>{course.level || "Beginner"}</td>
              <td>{formatDate(course.createdAt)}</td>
              <td>
                <span className={`admin-status ${course.status}`}>
                  {course.status}
                </span>
              </td>
              {activeSection === "approvals" && (
                <td>
                  <div className="admin-action-buttons">
                    <button
                      className="admin-icon-button view"
                      title="View course"
                      onClick={() => setSelectedCourse(course)}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="admin-icon-button approve"
                      title="Approve course"
                      onClick={() => updateCourseStatus(course, "approved")}
                    >
                      <CheckCircle2 size={16} />
                    </button>
                    <button
                      className="admin-icon-button reject"
                      title="Reject course"
                      onClick={() => updateCourseStatus(course, "rejected")}
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {filteredCourses.length === 0 && (
        <div className="admin-empty-state">
          <BookOpen size={35} />
          <h3>No courses found</h3>
          <p>
            {activeSection === "approvals"
              ? "There are no courses waiting for approval."
              : "No courses match your search."}
          </p>
        </div>
      )}
    </div>
  );

  const renderActivity = () => (
    <div className="admin-activity-list">
      {activity.length > 0 ? (
        activity.map((item) => (
          <div className="admin-activity-item" key={item.id}>
            <div className="admin-activity-icon">
              <Activity size={18} />
            </div>
            <div className="admin-activity-content">
              <strong>{item.action}</strong>
              <p>{item.details}</p>
              <span>{formatDateTime(item.createdAt)}</span>
            </div>
          </div>
        ))
      ) : (
        <div className="admin-empty-state">
          <Activity size={35} />
          <h3>No activity yet</h3>
          <p>Important LMS activities will appear here.</p>
        </div>
      )}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="admin-stats-grid">
        <StatCard
          title="Total Students"
          value={students.filter((item) => getStatus(item) !== "archived").length}
          description="Non-archived learners"
          icon={GraduationCap}
          color="green"
        />
        <StatCard
          title="Total Teachers"
          value={teachers.filter((item) => getStatus(item) !== "archived").length}
          description="Non-archived instructors"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Courses"
          value={courses.length}
          description="Submitted courses"
          icon={BookOpen}
          color="purple"
        />
        <StatCard
          title="Pending Approvals"
          value={pendingCourses.length}
          description="Courses to review"
          icon={Clock}
          color="orange"
        />
      </div>

      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Course Approval Requests</h3>
              <p>Review courses submitted by teachers.</p>
            </div>
            <button
              className="admin-text-button"
              onClick={() => changeSection("approvals")}
            >
              View all
            </button>
          </div>

          {pendingCourses.length > 0 ? (
            pendingCourses.slice(0, 5).map((course) => (
              <div className="admin-pending-item" key={course.id}>
                <div className="admin-course-mini-icon">
                  <BookOpen size={19} />
                </div>
                <div className="admin-pending-details">
                  <strong>{course.title}</strong>
                  <span>By {course.teacherName}</span>
                </div>
                <span className="admin-status pending">Pending</span>
              </div>
            ))
          ) : (
            <div className="admin-small-empty">
              <CheckCircle2 size={22} />
              <span>All course requests have been reviewed.</span>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Platform Summary</h3>
              <p>Current learning platform activity.</p>
            </div>
            <TrendingUp size={22} className="admin-summary-icon" />
          </div>

          <div className="admin-summary-row">
            <span>Approved courses</span>
            <strong>{approvedCourses.length}</strong>
          </div>
          <div className="admin-summary-row">
            <span>Rejected courses</span>
            <strong>{rejectedCourses.length}</strong>
          </div>
          <div className="admin-summary-row">
            <span>Archived accounts</span>
            <strong>{archivedUsers.length}</strong>
          </div>
          <div className="admin-summary-row">
            <span>Live classes created</span>
            <strong>
              {teachers.reduce(
                (total, teacher) =>
                  total +
                  readStorage(`lms_classes_${teacher.id || teacher.email}`).length,
                0
              )}
            </strong>
          </div>
          <div className="admin-summary-row">
            <span>Assignments created</span>
            <strong>
              {teachers.reduce(
                (total, teacher) =>
                  total +
                  readStorage(
                    `lms_assignments_${teacher.id || teacher.email}`
                  ).length,
                0
              )}
            </strong>
          </div>
        </section>
      </div>

      <section className="admin-panel admin-recent-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Latest actions across the platform.</p>
          </div>
          <button
            className="admin-text-button"
            onClick={() => changeSection("activity")}
          >
            View logs
          </button>
        </div>

        {activity.length > 0 ? (
          activity.slice(0, 4).map((item) => (
            <div className="admin-recent-activity" key={item.id}>
              <div className="admin-recent-dot" />
              <div>
                <strong>{item.action}</strong>
                <p>{item.details}</p>
              </div>
              <span>{formatDate(item.createdAt)}</span>
            </div>
          ))
        ) : (
          <p className="admin-muted">No recent activity to display.</p>
        )}
      </section>
    </>
  );

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <button
          className="admin-mobile-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <strong>lms-ngitl</strong>
            <span>ADMIN PANEL</span>
          </div>
          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => changeSection(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.count > 0 && (
                  <span className="admin-nav-count">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar admin-profile-avatar">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <span className="admin-breadcrumb">Admin / Workspace</span>
              <h1>{sectionTitles[activeSection]}</h1>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <button
              className="admin-refresh-button"
              onClick={loadDashboardData}
              title="Refresh dashboard"
            >
              <RefreshCw size={17} />
            </button>
            <div className="admin-topbar-user">
              <div className="admin-avatar">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <span>{user.name}</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {activeSection === "overview" && (
            <>
              <section className="admin-welcome-banner">
                <div>
                  <span>ADMINISTRATOR WORKSPACE</span>
                  <h2>Welcome back, {user.name?.split(" ")[0]}!</h2>
                  <p>
                    Here's what's happening across your learning platform.
                  </p>
                </div>
                <div className="admin-banner-icon">
                  <LayoutDashboard size={65} />
                </div>
              </section>
              {renderOverview()}
            </>
          )}

          {["students", "teachers", "archived"].includes(activeSection) && (
            <>
              <div className="admin-section-intro">
                <div>
                  <h2>
                    {activeSection === "students"
                      ? "Registered Students"
                      : activeSection === "teachers"
                        ? "Registered Teachers"
                        : "Archived Accounts"}
                  </h2>
                  <p>
                    {activeSection === "archived"
                      ? "Restore archived accounts or permanently delete test accounts."
                      : "Manage account access and review registered users."}
                  </p>
                </div>
                <div className="admin-result-count">
                  {filteredUsers.length} users
                </div>
              </div>

              <div className="admin-user-toolbar">
                <div className="admin-search-bar">
                  <Search size={19} />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <select
                  className="admin-filter-select"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                  {activeSection === "archived" && (
                    <option value="archived">Archived</option>
                  )}
                </select>
              </div>

              {renderUserTable()}
            </>
          )}

          {["approvals", "approved-courses"].includes(activeSection) && (
            <>
              <div className="admin-section-intro">
                <div>
                  <h2>
                    {activeSection === "approvals"
                      ? "Review Submitted Courses"
                      : "Published Courses"}
                  </h2>
                  <p>
                    {activeSection === "approvals"
                      ? "Approve or reject courses submitted by teachers."
                      : "Courses approved and ready for students."}
                  </p>
                </div>
                <div className="admin-result-count">
                  {filteredCourses.length} courses
                </div>
              </div>

              <div className="admin-search-bar">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search courses or teachers..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              {renderCourseTable()}
            </>
          )}

          {activeSection === "activity" && (
            <>
              <div className="admin-section-intro">
                <div>
                  <h2>Platform Activity</h2>
                  <p>
                    Track registrations, account management, and course approvals.
                  </p>
                </div>
                <div className="admin-result-count">
                  {activity.length} activities
                </div>
              </div>
              {renderActivity()}
            </>
          )}
        </div>
      </main>

      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="admin-course-modal admin-user-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span>USER DETAILS</span>
                <h2>{selectedUser.name}</h2>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-user-detail">
              <span>Email address</span>
              <strong>{selectedUser.email}</strong>
            </div>
            <div className="admin-user-detail">
              <span>Account type</span>
              <strong>{selectedUser.role}</strong>
            </div>
            <div className="admin-user-detail">
              <span>Registration date</span>
              <strong>{formatDate(selectedUser.createdAt)}</strong>
            </div>
            <div className="admin-user-detail">
              <span>Account status</span>
              <strong className={`admin-status ${getStatus(selectedUser)}`}>
                {getStatus(selectedUser)}
              </strong>
            </div>
            {selectedUser.statusReason && (
              <div className="admin-user-detail">
                <span>Last status reason</span>
                <strong>{selectedUser.statusReason}</strong>
              </div>
            )}

            <div className="admin-user-modal-actions">
              {getStatus(selectedUser) !== "active" && (
                <button
                  className="admin-approve-button"
                  onClick={() => handleUserStatus(selectedUser, "active")}
                >
                  <UserCheck size={17} />
                  Activate / Restore
                </button>
              )}
              {getStatus(selectedUser) === "active" && (
                <button
                  className="admin-reject-button"
                  onClick={() => handleUserStatus(selectedUser, "suspended")}
                >
                  <ShieldAlert size={17} />
                  Suspend
                </button>
              )}
              {getStatus(selectedUser) !== "archived" && (
                <button
                  className="admin-secondary-button"
                  onClick={() => handleUserStatus(selectedUser, "archived")}
                >
                  <Archive size={17} />
                  Archive
                </button>
              )}
              <button
                className="admin-delete-button"
                onClick={() => handlePermanentDelete(selectedUser)}
              >
                <Trash2 size={17} />
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedCourse && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="admin-course-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span>COURSE REVIEW</span>
                <h2>{selectedCourse.title}</h2>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-course-detail">
              <span>Teacher</span>
              <strong>{selectedCourse.teacherName}</strong>
            </div>
            <div className="admin-course-detail">
              <span>Teacher email</span>
              <strong>{selectedCourse.teacherEmail}</strong>
            </div>
            <div className="admin-course-detail">
              <span>Category</span>
              <strong>{selectedCourse.category || "General"}</strong>
            </div>
            <div className="admin-course-detail">
              <span>Level and duration</span>
              <strong>
                {selectedCourse.level || "Beginner"} ·{" "}
                {selectedCourse.duration || "Not specified"}
              </strong>
            </div>
            <div className="admin-course-description">
              <span>Course description</span>
              <p>
                {selectedCourse.description ||
                  "No course description was provided."}
              </p>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-reject-button"
                onClick={() => updateCourseStatus(selectedCourse, "rejected")}
              >
                <XCircle size={17} />
                Reject
              </button>
              <button
                className="admin-approve-button"
                onClick={() => updateCourseStatus(selectedCourse, "approved")}
              >
                <CheckCircle2 size={17} />
                Approve Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
