# Uncluttered
Uncluttered is a lightweight, student-focused task and project management system that brings Jira‑style workflows to student teams without the usual enterprise complexity. It focuses on just the essential features students need to plan, track, and complete coursework and projects together.

### Features
- **User authentication**: Secure registration and login with JWT-based sessions.
- **Project workspaces**: Create separate projects for different subjects, clubs, or teams.
- **Issue tracking (tasks/bugs/stories)**: Create, assign, and prioritize issues with statuses like `todo`, `in‑progress`, `peer‑review`, and `done`.
- **Team collaboration**: Add project members, assign owners and contributors, and manage membership per project.
- **Comments & discussion**: Threaded comments on issues so teams can discuss work in context.
- **File attachments**: Attach supporting files (screenshots, documents, etc.) to issues.
- **Search & saved filters**: Full‑text search across issues with filters by status, priority, type, assignee, and project, plus saved searches for frequent queries.
- **Progress insights**: Basic reporting on issue status distribution and throughput over time to show how work is moving.
- **Student-friendly UX**: Minimal, uncluttered interface built specifically for small teams and classroom projects.

### Project Structure
- **`backend/`** – Node.js + Express + TypeScript API backed by MongoDB.
- **`frontend/`** – React + TypeScript + Vite + Tailwind CSS single-page application.

### Tech Stack
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, React Big Calendar
- **Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose
- **Auth & Security**: JWT, bcrypt, helmet, rate limiting, validation & XSS protection

### Setup and Installation

#### Prerequisites
- Node.js (LTS recommended)
- MongoDB (local instance or Atlas connection)

#### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (you can copy from `.env.example`) with values similar to:
   ```bash
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/uncluttered
   JWT_SECRET=replace-me
   CORS_ORIGIN=http://localhost:5173
   ```
4. Start the backend server (development):
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:4000` (or the port you configure).

#### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at the Vite dev URL (typically `http://localhost:5173`).

### API Overview
Key backend routes (all under `/api` and protected by JWT where applicable):
- **Auth**: `/auth/register`, `/auth/login`, `/auth/me`
- **Users**: `/users`, `/users/:id`, `/users/search/email`, `/users/seed`
- **Projects**: `/projects`, `/projects/:id`, `/projects/:id/members`
- **Issues**: `/projects/:id/issues`, `/issues/:id`, `/issues/:id/status`, `/issues/:id/assignee`, `/issues/:id/comments`, `/issues/timeline`
- **Search**: `/search/issues`, `/search/saved`
- **Reports**: `/reports/summary`, `/reports/throughput`
- **Files & Attachments**: `/uploads`, `/issues/:id/attachments`

### Intended Users and Roles
- **Students**: Organize assignments, sprints, and group tasks in shared projects.
- **Team leads / coordinators**: Create projects, invite members, assign work, and monitor progress.
- **Faculty / mentors (optional)**: View project boards and reports to track team activity at a glance.

