# Sports Store

Sports equipment store management system.

## Backend (Chapter 4)

The initial REST API backend is in the `backend/` directory and implements the `Users` and `Tasks` resources defined in the API contract.

### Requirements
- Docker Desktop or Docker Engine

### Build the Docker image

Run these commands from the repository root:

```bash
docker build -t sports-store-backend:1.0 ./backend
```

### Run the container with port mapping

```bash
docker run -d --name sports-store-api -p 3000:3000 sports-store-backend:1.0
```

The API will be available at `http://localhost:3000`.

### Verify the running API

```bash
docker ps
curl http://localhost:3000/api/v1/users
curl http://localhost:3000/api/v1/tasks
```

### Stop and remove the container

```bash
docker stop sports-store-api
docker rm sports-store-api
```

### Run without Docker (development)

```bash
cd backend
npm install
npm start
```

### Notes
- This is the first minimal backend iteration, not a production deployment.
- Data is currently stored in memory and resets when the process/container restarts. Persistent storage will be addressed in the Storage Architecture activity.
- The API currently exposes the `Users` and `Tasks` endpoints from the initial API contract.
