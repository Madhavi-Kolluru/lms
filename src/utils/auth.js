
const USERS_KEY = "lms_ngitl_users";
const SESSION_KEY = "lms_ngitl_session";
const ACTIVITY_KEY = "lms_admin_activity";

const DEFAULT_ADMIN = {
  id: "admin-default",
  name: "LMS Administrator",
  email: "admin@lms.com",
  password: "Admin@123",
  role: "admin",
  status: "active"
};

export function getUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

export function ensureDefaultAdmin() {
  const users = getUsers();
  const exists = users.some(
    (user) => user.email?.toLowerCase() === DEFAULT_ADMIN.email
  );

  if (!exists) {
    localStorage.setItem(
      USERS_KEY,
      JSON.stringify([...users, DEFAULT_ADMIN])
    );
  }
}

export function getUserStatus(user) {
  if (!user) return "unknown";
  return user.status || "active";
}

export function registerUser({ name, email, password, role }) {
  ensureDefaultAdmin();

  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();

  if (!name?.trim()) throw new Error("Please enter your name.");
  if (!normalizedEmail) throw new Error("Please enter your email.");
  if (!password) throw new Error("Please enter your password.");

  if (!["student", "teacher"].includes(role)) {
    throw new Error("Please select Student or Teacher.");
  }

  if (users.some((user) => user.email?.toLowerCase() === normalizedEmail)) {
    throw new Error("Email already registered.");
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
    status: "active",
    createdAt: new Date().toISOString()
  };

  localStorage.setItem(
    USERS_KEY,
    JSON.stringify([...users, newUser])
  );

  addAdminActivity(
    `${role === "teacher" ? "Teacher" : "Student"} registration`,
    `${newUser.name} registered as a ${role}.`
  );

  const session = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    status: newUser.status
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function loginUser({ email, password }) {
  ensureDefaultAdmin();

  const normalizedEmail = email.trim().toLowerCase();

  const user = getUsers().find(
    (item) =>
      item.email?.toLowerCase() === normalizedEmail &&
      item.password === password
  );

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const status = getUserStatus(user);

  if (["suspended", "inactive", "archived"].includes(status)) {
    throw new Error(
      "Your account is currently unavailable. Please contact the administrator."
    );
  }

  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function updateUserProfile(userId, updates) {
  const users = getUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    throw new Error("User account not found.");
  }

  const currentUser = users[userIndex];

  const updatedName =
    updates.name !== undefined ? updates.name.trim() : currentUser.name;

  const updatedEmail =
    updates.email !== undefined
      ? updates.email.trim().toLowerCase()
      : currentUser.email;

  if (!updatedName) throw new Error("Name cannot be empty.");
  if (!updatedEmail) throw new Error("Email cannot be empty.");

  const emailExists = users.some(
    (user) =>
      user.id !== userId &&
      user.email?.toLowerCase() === updatedEmail
  );

  if (emailExists) {
    throw new Error("This email is already registered.");
  }

  const updatedUser = {
    ...currentUser,
    name: updatedName,
    email: updatedEmail
  };

  users[userIndex] = updatedUser;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const session = getCurrentUser();

  if (session?.id === userId) {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        ...session,
        name: updatedUser.name,
        email: updatedUser.email
      })
    );
  }

  return updatedUser;
}

export function updateUserStatus(userId, status, reason = "") {
  const allowedStatuses = [
    "active",
    "inactive",
    "suspended",
    "archived"
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid account status.");
  }

  const users = getUsers();
  const index = users.findIndex((user) => user.id === userId);

  if (index === -1) throw new Error("User not found.");

  const user = users[index];

  if (user.role === "admin") {
    throw new Error("Admin account status cannot be changed here.");
  }

  const now = new Date().toISOString();

  users[index] = {
    ...user,
    status,
    statusReason: reason.trim(),
    statusUpdatedAt: now,
    ...(status === "archived" ? { archivedAt: now } : {})
  };

  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const session = getCurrentUser();

  if (session?.id === userId && status !== "active") {
    localStorage.removeItem(SESSION_KEY);
  }

  addAdminActivity(
    `Account ${status}`,
    `${user.name} (${user.email}) was marked as ${status}.${reason.trim() ? ` Reason: ${reason.trim()}` : ""}`
  );

  return users[index];
}

export function permanentlyDeleteUser(userId, reason = "") {
  const users = getUsers();
  const user = users.find((item) => item.id === userId);

  if (!user) throw new Error("User not found.");

  if (user.role === "admin") {
    throw new Error("Admin accounts cannot be deleted here.");
  }

  const updatedUsers = users.filter((item) => item.id !== userId);

  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

  const session = getCurrentUser();

  if (session?.id === userId) {
    localStorage.removeItem(SESSION_KEY);
  }

  addAdminActivity(
    "User permanently deleted",
    `${user.name} (${user.email}) was permanently removed from registered users.${reason.trim() ? ` Reason: ${reason.trim()}` : ""} Historical course and attendance storage was not automatically deleted.`
  );

  return user;
}

export function getAdminActivity() {
  try {
    const logs = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    return Array.isArray(logs) ? logs : [];
  } catch {
    return [];
  }
}

export function addAdminActivity(action, details) {
  const logs = getAdminActivity();

  const updatedLogs = [
    {
      id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      action,
      details,
      createdAt: new Date().toISOString()
    },
    ...logs
  ].slice(0, 500);

  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updatedLogs));
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}
