# Sports Store

Sports equipment store management system.

## Backend and PostgreSQL

The REST API is in `backend/` and provides the `Users` and `Tasks` resources. PostgreSQL is the persistent primary database.

### Requirements
- Docker Desktop or Docker Engine with Docker Compose

### Start the API and database

Run this command from the repository root:

```bash
docker compose up --build -d
```

Docker Compose starts PostgreSQL and the API. The backend waits for the database health check, creates the required tables, and inserts the initial admin user and sample task if they do not already exist.

### Verify the API

```bash
docker compose ps
curl http://localhost:3000/api/v1/users
curl http://localhost:3000/api/v1/tasks
```

### Stop the services

```bash
docker compose down
```

To remove the database volume and permanently delete the stored project data as well:

```bash
docker compose down -v
```

### Run locally without Docker

Create a PostgreSQL database and set its connection string before starting the backend:

```bash
cd backend
npm install
```

Linux/macOS:
```bash
export DATABASE_URL="postgres://sports_store:your_password@localhost:5432/sports_store"
npm start
```

PowerShell:
```powershell
$env:DATABASE_URL="postgres://sports_store:your_password@localhost:5432/sports_store"
npm start
```

### Run integration tests

The test suite requires a reachable PostgreSQL database. Set `DATABASE_URL` to a dedicated test database, then run:

```bash
cd backend
npm install
npm test
```

Tests reset the configured test database before running. Never point the test suite at a database containing data you need to keep.

### Database configuration

The backend accepts a standard `DATABASE_URL` PostgreSQL connection string. Alternatively, it reads `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD`.

PostgreSQL stores users and tasks persistently. The database schema is defined in `backend/db/schema.sql`. A named Docker volume keeps database records when containers are stopped or recreated.

### Current scope

- Users and Tasks CRUD operations use parameterized PostgreSQL queries.
- PostgreSQL enforces unique user emails, task status values, and the task-to-user foreign key.
- Redis, authentication, and role-based authorization are not part of this database-connection change.