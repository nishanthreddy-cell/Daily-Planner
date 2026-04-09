# Full Stack Todo Application

A complete Todo application with:
- Separate frontend and backend folders
- REST API with CRUD operations
- Persistent SQLite database
- User authentication with JWT
- Search and sort support
- Loading and error feedback in the UI

## Tech Stack

- Frontend: Vanilla JavaScript + Vite
- Backend: Node.js + Express
- Database: SQLite (via better-sqlite3)
- Auth: JWT + bcrypt password hashing

## Project Structure

major prroject/
  backend/
  frontend/
  README.md

## Prerequisites

- Node.js 18+
- npm

## Setup

1. Install backend dependencies

   cd backend
   npm install

2. Install frontend dependencies

   cd ../frontend
   npm install

3. Create environment files

   Backend:
   - Copy backend/.env.example to backend/.env

   Frontend:
   - Copy frontend/.env.example to frontend/.env

## Environment Variables

### Backend (backend/.env)

- PORT: API server port (default: 4000)
- JWT_SECRET: Secret key used to sign JWT tokens
- DB_PATH: SQLite file path
- CORS_ORIGIN: Allowed frontend origin

Example:

PORT=4000
JWT_SECRET=change-this-in-production
DB_PATH=./todo.sqlite
CORS_ORIGIN=http://localhost:5173

### Frontend (frontend/.env)

- VITE_API_BASE_URL: Base URL for backend API

Example:

VITE_API_BASE_URL=http://localhost:4000/api

## Running The App

Run backend:

cd backend
npm run dev

Run frontend in another terminal:

cd frontend
npm run dev

Default URLs:
- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- Health endpoint: http://localhost:4000/api/health

## Data Model

### User

- id: integer
- username: string (unique)
- password_hash: string
- created_at: datetime

### Task

- id: integer
- user_id: integer (owner)
- title: string
- is_completed: boolean
- created_at: datetime

## Authentication

1. Register with username and password
2. Login to receive JWT token
3. Send token in Authorization header for task endpoints

Authorization header format:

Authorization: Bearer <token>

## API Documentation

Base URL: /api

### Health

#### GET /health

Response 200:

{
  "status": "ok"
}

### Auth

#### POST /auth/register

Create a user account.

Request body:

{
  "username": "alice",
  "password": "secret123"
}

Responses:
- 201 Created: User registered
- 400 Bad Request: Validation failed
- 409 Conflict: Username already exists

Example success response:

{
  "message": "User registered",
  "user": {
    "id": 1,
    "username": "alice"
  }
}

#### POST /auth/login

Authenticate user and issue token.

Request body:

{
  "username": "alice",
  "password": "secret123"
}

Responses:
- 200 OK: Login successful
- 400 Bad Request: Missing username/password
- 401 Unauthorized: Invalid credentials

Example success response:

{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "username": "alice"
  }
}

### Tasks (Authenticated)

All task endpoints require Authorization: Bearer <token>.

Task response shape:

{
  "id": 1,
  "user_id": 1,
  "title": "Buy groceries",
  "is_completed": false,
  "created_at": "2026-03-23 16:00:00"
}

#### GET /tasks

Get tasks for logged-in user.

Query parameters:
- search: string (title contains, case-insensitive)
- completed: true | false
- sort: asc | desc (by created_at, default desc)

Example:

GET /api/tasks?search=buy&completed=false&sort=asc

Responses:
- 200 OK: Returns array of tasks
- 401 Unauthorized: Missing/invalid token

#### POST /tasks

Create a new task.

Request body:

{
  "title": "Read docs"
}

Responses:
- 201 Created: Returns created task
- 400 Bad Request: Empty title
- 401 Unauthorized: Missing/invalid token

#### PUT /tasks/:id

Update task title and/or completion status.

Request body (any or both fields):

{
  "title": "Read API docs",
  "is_completed": true
}

Responses:
- 200 OK: Returns updated task
- 400 Bad Request: Invalid id or invalid title
- 401 Unauthorized: Missing/invalid token
- 404 Not Found: Task not found for user

#### DELETE /tasks/:id

Delete a task by id.

Responses:
- 200 OK: Task deleted
- 400 Bad Request: Invalid id
- 401 Unauthorized: Missing/invalid token
- 404 Not Found: Task not found for user

## UI Features Included

## Latest UI Update (April 9, 2026)

The frontend UI has been updated with a full-screen dashboard experience and working navigation flows.

### What Was Added

- Full-screen layout for the authenticated dashboard (sidebar + content fills viewport)
- Functional sidebar navigation for:
  - Task List
  - Calendar
  - Settings
  - History
- Functional left rail quick actions for:
  - Dashboard
  - Add Task (focuses task input)
  - Notes/History
  - People/Settings
  - Analytics (sorts by highest rating)
  - Calendar
- Top utility actions for:
  - Search focus
  - Copy current view link
  - Sidebar toggle
- Task card rendering fix:
  - Subtitle, star rating, badges, and actions now render in separate grid areas without overlap

### UI Views Covered

- Login screen
- Dashboard with metrics and task cards
- Settings page with profile info and avatar upload/remove actions

### Screenshot Placeholders

Add screenshots under `frontend/docs/images/` using these exact names:

- `login-screen.png`
- `dashboard-view.png`
- `settings-view.png`

Once added, they will render below:

![Login Screen](frontend/docs/images/login-screen.png)
![Dashboard View](frontend/docs/images/dashboard-view.png)
![Settings View](frontend/docs/images/settings-view.png)

- Register and login
- Create, edit, complete, and delete tasks
- Async API updates without full page reload
- Loading indicator while requests are in progress
- Toast notifications for request failures or server-down cases
- Search and status filter
- Date sort (newest/oldest)

## Security Notes

- Passwords are hashed with bcrypt before storage
- JWT is required for all task operations
- Task queries are scoped to authenticated user id
- Input validation is applied for username, password, task ids, and task title

## Build Commands

Frontend production build:

cd frontend
npm run build

Backend production start:

cd backend
npm start

## Common Issues

1. Frontend cannot reach backend
- Ensure backend is running on PORT from backend/.env
- Ensure frontend VITE_API_BASE_URL points to backend /api
- Ensure CORS_ORIGIN matches frontend URL

2. Login fails with Invalid credentials
- Confirm user is registered first
- Username matching is lowercased by backend

3. SQLite file not created
- Check write permission in backend directory
- Verify DB_PATH value in backend/.env
