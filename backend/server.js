const express = require("express");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// In-memory data keeps this first backend iteration self-contained.
// Persistent storage is intentionally left for the Storage Architecture activity.
let users = [
  {
    id: 1,
    fullName: "Store Admin",
    email: "admin@sports-store.local",
    role: "admin",
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

let tasks = [
  {
    id: 1,
    title: "Check football inventory",
    description: "Review available football sizes and quantities.",
    status: "todo",
    assignedTo: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

let nextUserId = 2;
let nextTaskId = 2;

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.get("/api/v1/users", (_req, res) => {
  res.status(200).json(users);
});

app.get("/api/v1/users/:id", (req, res) => {
  const user = users.find((item) => item.id === Number(req.params.id));
  if (!user) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");
  return res.status(200).json(user);
});

app.post("/api/v1/users", (req, res) => {
  const { fullName, email, role = "customer" } = req.body || {};
  if (typeof fullName !== "string" || !fullName.trim() || !isValidEmail(email)) {
    return sendError(res, 400, "INVALID_USER_INPUT", "A fullName and valid email are required.");
  }
  if (users.some((item) => item.email.toLowerCase() === email.toLowerCase())) {
    return sendError(res, 409, "EMAIL_ALREADY_EXISTS", "A user with this email already exists.");
  }

  const user = {
    id: nextUserId++,
    fullName: fullName.trim(),
    email: email.trim(),
    role: typeof role === "string" ? role : "customer",
    isActive: true,
    createdAt: new Date().toISOString()
  };
  users.push(user);
  return res.status(201).json(user);
});

app.patch("/api/v1/users/:id", (req, res) => {
  const user = users.find((item) => item.id === Number(req.params.id));
  if (!user) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");

  const { fullName, email, role, isActive } = req.body || {};
  if (email !== undefined && !isValidEmail(email)) {
    return sendError(res, 400, "INVALID_EMAIL", "A valid email is required.");
  }
  if (email !== undefined && users.some((item) => item.id !== user.id && item.email.toLowerCase() === email.toLowerCase())) {
    return sendError(res, 409, "EMAIL_ALREADY_EXISTS", "A user with this email already exists.");
  }
  if (fullName !== undefined) user.fullName = String(fullName).trim();
  if (email !== undefined) user.email = email.trim();
  if (role !== undefined) user.role = String(role);
  if (isActive !== undefined) user.isActive = Boolean(isActive);
  return res.status(200).json(user);
});

app.delete("/api/v1/users/:id", (req, res) => {
  const index = users.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");
  users.splice(index, 1);
  return res.status(204).send();
});

app.get("/api/v1/tasks", (_req, res) => {
  res.status(200).json(tasks);
});

app.get("/api/v1/tasks/:id", (req, res) => {
  const task = tasks.find((item) => item.id === Number(req.params.id));
  if (!task) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");
  return res.status(200).json(task);
});

app.post("/api/v1/tasks", (req, res) => {
  const { title, description = "", assignedTo } = req.body || {};
  if (typeof title !== "string" || !title.trim()) {
    return sendError(res, 400, "INVALID_TASK_INPUT", "A task title is required.");
  }
  if (assignedTo !== undefined && !users.some((user) => user.id === Number(assignedTo))) {
    return sendError(res, 400, "INVALID_ASSIGNEE", "assignedTo must reference an existing user.");
  }

  const now = new Date().toISOString();
  const task = {
    id: nextTaskId++,
    title: title.trim(),
    description: String(description),
    status: "todo",
    assignedTo: assignedTo === undefined ? null : Number(assignedTo),
    createdAt: now,
    updatedAt: now
  };
  tasks.push(task);
  return res.status(201).json(task);
});

app.patch("/api/v1/tasks/:id", (req, res) => {
  const task = tasks.find((item) => item.id === Number(req.params.id));
  if (!task) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");

  const { title, description, status, assignedTo } = req.body || {};
  if (status !== undefined && !["todo", "in_progress", "done"].includes(status)) {
    return sendError(res, 400, "INVALID_TASK_STATUS", "status must be todo, in_progress, or done.");
  }
  if (assignedTo !== undefined && assignedTo !== null && !users.some((user) => user.id === Number(assignedTo))) {
    return sendError(res, 400, "INVALID_ASSIGNEE", "assignedTo must reference an existing user.");
  }

  if (title !== undefined) task.title = String(title).trim();
  if (description !== undefined) task.description = String(description);
  if (status !== undefined) task.status = status;
  if (assignedTo !== undefined) task.assignedTo = assignedTo === null ? null : Number(assignedTo);
  task.updatedAt = new Date().toISOString();
  return res.status(200).json(task);
});

app.delete("/api/v1/tasks/:id", (req, res) => {
  const index = tasks.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");
  tasks.splice(index, 1);
  return res.status(204).send();
});

app.use((req, res) => {
  sendError(res, 404, "ROUTE_NOT_FOUND", `No route found for ${req.method} ${req.path}.`);
});

if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sports Store API is running on port ${PORT}`);
  });
}

module.exports = app;
