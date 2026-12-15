const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");
const { initializeDatabase, closeDatabase } = require("../db");

let server;
let baseUrl;

test.before(async () => {
  await initializeDatabase({ reset: true });
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
  await closeDatabase();
});

test("GET /api/v1/users returns the seeded users from PostgreSQL", async () => {
  const response = await fetch(`${baseUrl}/api/v1/users`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body));
  assert.ok(body.some((user) => user.email === "admin@sports-store.local"));
});

test("POST /api/v1/users persists a user", async () => {
  const response = await fetch(`${baseUrl}/api/v1/users`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fullName: "Test Customer", email: "customer@example.com" })
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.fullName, "Test Customer");
  assert.equal(body.email, "customer@example.com");

  const readBack = await fetch(`${baseUrl}/api/v1/users/${body.id}`);
  assert.equal(readBack.status, 200);
  assert.equal((await readBack.json()).email, "customer@example.com");
});

test("POST /api/v1/users rejects a duplicate email", async () => {
  const response = await fetch(`${baseUrl}/api/v1/users`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fullName: "Duplicate Customer", email: "customer@example.com" })
  });
  const body = await response.json();

  assert.equal(response.status, 409);
  assert.equal(body.error.code, "EMAIL_ALREADY_EXISTS");
});

test("POST /api/v1/tasks rejects a non-existent assignee", async () => {
  const response = await fetch(`${baseUrl}/api/v1/tasks`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Invalid assignment", assignedTo: 999999 })
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error.code, "INVALID_ASSIGNEE");
});

test("PATCH /api/v1/tasks/:id persists a task status update", async () => {
  const response = await fetch(`${baseUrl}/api/v1/tasks/1`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "in_progress" })
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.id, 1);
  assert.equal(body.status, "in_progress");

  const readBack = await fetch(`${baseUrl}/api/v1/tasks/1`);
  assert.equal((await readBack.json()).status, "in_progress");
});