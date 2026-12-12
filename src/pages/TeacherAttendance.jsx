import { useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  Search,
  Users,
  CheckCircle2,
  XCircle,
  Clock3,
  Save,
  Filter,
  ClipboardCheck
} from "lucide-react";

import { getUsers } from "../utils/auth";
import "../styles/TeacherAttendance.css";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getAttendanceRecords = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function TeacherAttendance({ courses = [] }) {
  let teacher = null;

  try {
    teacher = JSON.parse(localStorage.getItem("lms_ngitl_session"));
  } catch {
    teacher = null;
  }

  const teacherId =
    teacher?.id || teacher?.email || "unknown-teacher";

  const attendanceKey = `lms_attendance_${teacherId}`;

  const [records, setRecords] = useState(() =>
    getAttendanceRecords(attendanceKey)
  );

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [studentSearch, setStudentSearch] = useState("");

  const [historyCourse, setHistoryCourse] = useState("");
  const [historyDate, setHistoryDate] = useState("");
  const [historyStudent, setHistoryStudent] = useState("");

  const [attendance, setAttendance] = useState({});
  const [notice, setNotice] = useState("");

  const students = useMemo(() => {
    return getUsers().filter((user) => user.role === "student");
  }, []);

  // Save attendance records.

  useEffect(() => {
    localStorage.setItem(attendanceKey, JSON.stringify(records));
  }, [attendanceKey, records]);

  // Load saved attendance when course or date changes.

  useEffect(() => {
    if (!selectedCourse || !selectedDate) {
      setAttendance({});
      return;
    }

    const existingRecord = records.find(
      (record) =>
        record.courseId === selectedCourse &&
        record.date === selectedDate
    );

    if (existingRecord) {
      const savedAttendance = {};

      existingRecord.students?.forEach((student) => {
        savedAttendance[student.id] = student.status;
      });

      setAttendance(savedAttendance);
    } else {
      setAttendance({});
    }
  }, [selectedCourse, selectedDate, records]);

  const filteredStudents = useMemo(() => {
    const search = studentSearch.trim().toLowerCase();

    return students.filter((student) => {
      const name = student.name || "";
      const email = student.email || "";

      return (
        name.toLowerCase().includes(search) ||
        email.toLowerCase().includes(search)
      );
    });
  }, [students, studentSearch]);

  const presentCount = students.filter(
    (student) => attendance[student.id] === "Present"
  ).length;

  const absentCount = students.filter(
    (student) => attendance[student.id] === "Absent"
  ).length;

  const lateCount = students.filter(
    (student) => attendance[student.id] === "Late"
  ).length;

  const notMarkedCount = students.length - presentCount - absentCount - lateCount;

  const attendancePercentage =
    students.length > 0
      ? Math.round(((presentCount + lateCount) / students.length) * 100)
      : 0;

  const markStudent = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status
    }));

    setNotice("");
  };

  const markAllPresent = () => {
    const updatedAttendance = {};

    students.forEach((student) => {
      updatedAttendance[student.id] = "Present";
    });

    setAttendance(updatedAttendance);
    setNotice("All students marked as present. Save to confirm.");
  };

  const saveAttendance = () => {
    if (!selectedCourse) {
      setNotice("Please select a course first.");
      return;
    }

    if (!selectedDate) {
      setNotice("Please select an attendance date.");
      return;
    }

    if (students.length === 0) {
      setNotice("There are no registered students to mark.");
      return;
    }

    const allMarked = students.every(
      (student) => attendance[student.id]
    );

    if (!allMarked) {
      setNotice("Please mark attendance for every student before saving.");
      return;
    }

    const attendanceRecord = {
      id: `${selectedCourse}-${selectedDate}`,
      courseId: selectedCourse,
      date: selectedDate,
      teacherId,
      students: students.map((student) => ({
        id: student.id,
        name: student.name || "Student",
        email: student.email || "",
        status: attendance[student.id]
      })),
      updatedAt: new Date().toISOString()
    };

    setRecords((previous) => {
      const existingIndex = previous.findIndex(
        (record) =>
          record.courseId === selectedCourse &&
          record.date === selectedDate
      );

      if (existingIndex === -1) {
        return [...previous, attendanceRecord];
      }

      return previous.map((record, index) =>
        index === existingIndex ? attendanceRecord : record
      );
    });

    setNotice("Attendance saved successfully.");
  };

  const getCourseName = (courseId) => {
    return (
      courses.find((course) => course.id === courseId)?.title ||
      "Course not found"
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not selected";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "Invalid date";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const filteredHistory = records.filter((record) => {
    const matchesCourse =
      !historyCourse || record.courseId === historyCourse;

    const matchesDate =
      !historyDate || record.date === historyDate;

    const search = historyStudent.trim().toLowerCase();

    const matchesStudent =
      !search ||
      record.students?.some((student) =>
        `${student.name || ""} ${student.email || ""}`
          .toLowerCase()
          .includes(search)
      );

    return matchesCourse && matchesDate && matchesStudent;
  });

  const viewHistoryRecord = (record) => {
    setSelectedCourse(record.courseId);
    setSelectedDate(record.date);

    const savedAttendance = {};

    record.students?.forEach((student) => {
      savedAttendance[student.id] = student.status;
    });

    setAttendance(savedAttendance);
    setNotice("Saved attendance loaded. You can edit and save it again.");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <div className="teacher-attendance">
      {/* PAGE HEADER */}

      <div className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">STUDENT MANAGEMENT</span>
          <h2>Attendance Management</h2>
          <p>
            Mark daily attendance, track student presence, and review
            previous attendance records.
          </p>
        </div>

        <div className="attendance-heading-icon">
          <ClipboardCheck size={30} />
        </div>
      </div>

      {notice && (
        <div
          className="attendance-notice"
          role="status"
          aria-live="polite"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* COURSE AND DATE SELECTION */}

      <section className="attendance-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Attendance Details</h3>
            <p>Select a course and date to start marking attendance.</p>
          </div>
        </div>

        <div className="attendance-selection-grid">
          <label className="attendance-field">
            <span>Select Course</span>

            <div className="attendance-input-wrap">
              <BookOpenIcon />
              <select
                value={selectedCourse}
                onChange={(event) => {
                  setSelectedCourse(event.target.value);
                  setNotice("");
                }}
              >
                <option value="">Choose a course</option>

                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="attendance-field">
            <span>Attendance Date</span>

            <div className="attendance-input-wrap">
              <CalendarDays size={17} />
              <input
                type="date"
                value={selectedDate}
                max={getToday()}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setNotice("");
                }}
              />
            </div>
          </label>
        </div>

        {courses.length === 0 && (
          <p className="attendance-inline-message">
            Create a course in Manage Courses before taking attendance.
          </p>
        )}
      </section>

      {/* ATTENDANCE SUMMARY */}

      <div className="attendance-stats-grid">
        <div className="attendance-stat-card">
          <div className="attendance-stat-icon total">
            <Users size={21} />
          </div>
          <div>
            <p>Total Students</p>
            <h3>{students.length}</h3>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon present">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <p>Present</p>
            <h3>{presentCount}</h3>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon absent">
            <XCircle size={21} />
          </div>
          <div>
            <p>Absent</p>
            <h3>{absentCount}</h3>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon late">
            <Clock3 size={21} />
          </div>
          <div>
            <p>Late</p>
            <h3>{lateCount}</h3>
          </div>
        </div>
      </div>

      {/* STUDENT ATTENDANCE TABLE */}

      <section className="attendance-panel">
        <div className="attendance-panel-heading attendance-student-heading">
          <div>
            <h3>Mark Student Attendance</h3>
            <p>
              {selectedCourse
                ? `${getCourseName(selectedCourse)} · ${formatDate(selectedDate)}`
                : "Choose a course and date to mark attendance."}
            </p>
          </div>

          <button
            type="button"
            className="attendance-mark-all"
            onClick={markAllPresent}
            disabled={!selectedCourse || students.length === 0}
          >
            <CheckCircle2 size={16} />
            Mark All Present
          </button>
        </div>

        <div className="attendance-table-toolbar">
          <div className="attendance-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search students..."
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
            />
          </div>

          <span className="attendance-not-marked">
            {notMarkedCount} not marked
          </span>
        </div>

        {students.length === 0 ? (
          <div className="attendance-empty">
            <Users size={34} />
            <h3>No registered students</h3>
            <p>Student accounts will appear here after registration.</p>
          </div>
        ) : (
          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email Address</th>
                  <th>Attendance Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="attendance-student-name">
                          <div className="attendance-avatar">
                            {student.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>
                          <span>{student.name || "Student"}</span>
                        </div>
                      </td>

                      <td className="attendance-email">
                        {student.email || "—"}
                      </td>

                      <td>
                        <div className="attendance-status-actions">
                          {["Present", "Absent", "Late"].map((status) => (
                            <button
                              type="button"
                              key={status}
                              className={`attendance-status-button ${status.toLowerCase()} ${
                                attendance[student.id] === status
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                markStudent(student.id, status)
                              }
                            >
                              {status === "Present" && (
                                <CheckCircle2 size={14} />
                              )}
                              {status === "Absent" && (
                                <XCircle size={14} />
                              )}
                              {status === "Late" && (
                                <Clock3 size={14} />
                              )}
                              {status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="attendance-no-results">
                      No students match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="attendance-save-row">
          <div>
            <strong>{attendancePercentage}%</strong>
            <span> attendance rate (Present + Late)</span>
          </div>

          <button
            type="button"
            className="attendance-save-button"
            onClick={saveAttendance}
            disabled={!selectedCourse || students.length === 0}
          >
            <Save size={17} />
            Save Attendance
          </button>
        </div>
      </section>

      {/* ATTENDANCE HISTORY */}

      <section className="attendance-panel attendance-history-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Attendance History</h3>
            <p>Review and edit previously saved attendance.</p>
          </div>

          <div className="attendance-history-icon">
            <Filter size={20} />
          </div>
        </div>

        <div className="attendance-history-filters">
          <label className="attendance-field">
            <span>Filter by Course</span>
            <select
              value={historyCourse}
              onChange={(event) => setHistoryCourse(event.target.value)}
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </label>

          <label className="attendance-field">
            <span>Filter by Date</span>
            <input
              type="date"
              value={historyDate}
              onChange={(event) => setHistoryDate(event.target.value)}
            />
          </label>

          <label className="attendance-field">
            <span>Search Student</span>
            <input
              type="search"
              placeholder="Student name or email"
              value={historyStudent}
              onChange={(event) => setHistoryStudent(event.target.value)}
            />
          </label>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="attendance-empty attendance-history-empty">
            <CalendarDays size={32} />
            <h3>No attendance records found</h3>
            <p>Saved attendance records will appear here.</p>
          </div>
        ) : (
          <div className="attendance-history-list">
            {filteredHistory
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((record) => {
                const present = record.students?.filter(
                  (student) => student.status === "Present"
                ).length || 0;

                const absent = record.students?.filter(
                  (student) => student.status === "Absent"
                ).length || 0;

                const late = record.students?.filter(
                  (student) => student.status === "Late"
                ).length || 0;

                return (
                  <article
                    className="attendance-history-card"
                    key={record.id}
                  >
                    <div className="attendance-history-card-info">
                      <div className="attendance-history-card-icon">
                        <ClipboardCheck size={21} />
                      </div>

                      <div>
                        <h4>{getCourseName(record.courseId)}</h4>
                        <p>{formatDate(record.date)}</p>
                      </div>
                    </div>

                    <div className="attendance-history-counts">
                      <span className="history-present">
                        {present} Present
                      </span>
                      <span className="history-absent">
                        {absent} Absent
                      </span>
                      <span className="history-late">
                        {late} Late
                      </span>
                    </div>

                    <button
                      type="button"
                      className="attendance-history-view"
                      onClick={() => viewHistoryRecord(record)}
                    >
                      View / Edit
                    </button>
                  </article>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}

function BookOpenIcon() {
  return <ClipboardCheck size={17} />;
}