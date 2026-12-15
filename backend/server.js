const express = require("express");
const { pool, initializeDatabase, closeDatabase } = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function mapUser(row) {
  return {
    id: Number(row.id),
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at
  };
}

function mapTask(row) {
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    status: row.status,
    assignedTo: row.assigned_to === null ? null : Number(row.assigned_to),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

app.get("/api/v1/users", async (_req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM users ORDER BY id");
    res.status(200).json(result.rows.map(mapUser));
  } catch (error) { next(error); }
});

app.get("/api/v1/users/:id", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");
    res.status(200).json(mapUser(result.rows[0]));
  } catch (error) { next(error); }
});

app.post("/api/v1/users", async (req, res, next) => {
  try {
    const { fullName, email, role = "customer" } = req.body || {};
    if (typeof fullName !== "string" || !fullName.trim() || !isValidEmail(email)) {
      return sendError(res, 400, "INVALID_USER_INPUT", "A fullName and valid email are required.");
    }
    const result = await pool.query(
      "INSERT INTO users (full_name, email, role) VALUES ($1, $2, $3) RETURNING *",
      [fullName.trim(), email.trim().toLowerCase(), typeof role === "string" ? role : "customer"]
    );
    res.status(201).json(mapUser(result.rows[0]));
  } catch (error) {
    if (error.code === "23505") return sendError(res, 409, "EMAIL_ALREADY_EXISTS", "A user with this email already exists.");
    next(error);
  }
});

app.patch("/api/v1/users/:id", async (req, res, next) => {
  try {
    const { fullName, email, role, isActive } = req.body || {};
    if (email !== undefined && !isValidEmail(email)) {
      return sendError(res, 400, "INVALID_EMAIL", "A valid email is required.");
    }
    const result = await pool.query(
      `UPDATE users SET
        full_name = COALESCE($1, full_name),
        email = COALESCE($2, email),
        role = COALESCE($3, role),
        is_active = COALESCE($4, is_active)
       WHERE id = $5 RETURNING *`,
      [
        fullName === undefined ? null : String(fullName).trim(),
        email === undefined ? null : email.trim().toLowerCase(),
        role === undefined ? null : String(role),
        isActive === undefined ? null : Boolean(isActive),
        req.params.id
      ]
    );
    if (!result.rowCount) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");
    res.status(200).json(mapUser(result.rows[0]));
  } catch (error) {
    if (error.code === "23505") return sendError(res, 409, "EMAIL_ALREADY_EXISTS", "A user with this email already exists.");
    next(error);
  }
});

app.delete("/api/v1/users/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return sendError(res, 404, "USER_NOT_FOUND", "User was not found.");
    res.status(204).send();
  } catch (error) { next(error); }
});

app.get("/api/v1/tasks", async (_req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM tasks ORDER BY id");
    res.status(200).json(result.rows.map(mapTask));
  } catch (error) { next(error); }
});

app.get("/api/v1/tasks/:id", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM tasks WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");
    res.status(200).json(mapTask(result.rows[0]));
  } catch (error) { next(error); }
});

app.post("/api/v1/tasks", async (req, res, next) => {
  try {
    const { title, description = "", assignedTo } = req.body || {};
    if (typeof title !== "string" || !title.trim()) {
      return sendError(res, 400, "INVALID_TASK_INPUT", "A task title is required.");
    }
    if (assignedTo !== undefined && assignedTo !== null) {
      const user = await pool.query("SELECT id FROM users WHERE id = $1", [assignedTo]);
      if (!user.rowCount) return sendError(res, 400, "INVALID_ASSIGNEE", "assignedTo must reference an existing user.");
    }
    const result = await pool.query(
      "INSERT INTO tasks (title, description, assigned_to) VALUES ($1, $2, $3) RETURNING *",
      [title.trim(), String(description), assignedTo === undefined ? null : assignedTo]
    );
    res.status(201).json(mapTask(result.rows[0]));
  } catch (error) { next(error); }
});

app.patch("/api/v1/tasks/:id", async (req, res, next) => {
  try {
    const { title, description, status, assignedTo } = req.body || {};
    if (status !== undefined && !["todo", "in_progress", "done"].includes(status)) {
      return sendError(res, 400, "INVALID_TASK_STATUS", "status must be todo, in_progress, or done.");
    }
    if (assignedTo !== undefined && assignedTo !== null) {
      const user = await pool.query("SELECT id FROM users WHERE id = $1", [assignedTo]);
      if (!user.rowCount) return sendError(res, 400, "INVALID_ASSIGNEE", "assignedTo must reference an existing user.");
    }
    const result = await pool.query(
      `UPDATE tasks SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        status = COALESCE($3, status),
        assigned_to = CASE WHEN $4::boolean THEN $5::bigint ELSE assigned_to END,
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [
        title === undefined ? null : String(title).trim(),
        description === undefined ? null : String(description),
        status === undefined ? null : status,
        assignedTo !== undefined,
        assignedTo === undefined ? null : assignedTo,
        req.params.id
      ]
    );
    if (!result.rowCount) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");
    res.status(200).json(mapTask(result.rows[0]));
  } catch (error) { next(error); }
});

app.delete("/api/v1/tasks/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM tasks WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return sendError(res, 404, "TASK_NOT_FOUND", "Task was not found.");
    res.status(204).send();
  } catch (error) { next(error); }
});

app.use((req, res) => {
  sendError(res, 404, "ROUTE_NOT_FOUND", `No route found for ${req.method} ${req.path}.`);
});

app.use((error, _req, res, _next) => {
  console.error("API error:", error);
  sendError(res, 500, "INTERNAL_SERVER_ERROR", "An unexpected server error occurred.");
});

async function start() {
  try {
    await initializeDatabase();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Sports Store API connected to PostgreSQL and listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not initialize PostgreSQL:", error.message);
    await closeDatabase();
    process.exit(1);
  }
}

if (require.main === module) start();

module.exports = app;