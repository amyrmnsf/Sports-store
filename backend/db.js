const fs = require("node:fs");
const path = require("node:path");
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "sports_store",
  user: process.env.PGUSER || "sports_store",
  password: process.env.PGPASSWORD || "sports_store_dev",
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

async function initializeDatabase({ reset = false } = {}) {
  if (reset) {
    await pool.query("DROP TABLE IF EXISTS tasks CASCADE; DROP TABLE IF EXISTS users CASCADE;");
  }

  const schema = fs.readFileSync(path.join(__dirname, "db", "schema.sql"), "utf8");
  await pool.query(schema);
}

async function closeDatabase() {
  await pool.end();
}

module.exports = { pool, initializeDatabase, closeDatabase };