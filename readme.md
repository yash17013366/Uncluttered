# UNCLUTTERED - Project Documentation

## Overview

UNCLUTTERED is a modern issue tracking and project management application built with a TypeScript-based backend (Node.js/Express) and a React frontend. It provides a clean, uncluttered interface for managing projects, issues, teams, and reporting.

## Architecture

### Tech Stack

**Backend:**
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** Helmet, CORS, Rate Limiting, bcryptjs
- **File Upload:** Multer
- **Validation:** express-validator

**Frontend:**
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **State Management:** React Hooks (useState, useEffect)

## Project Structure

```
code_uncluttered/
├── backend/          # Node.js/Express API server
│   ├── src/
│   │   ├── app.ts           # Express app configuration
│   │   ├── server.ts        # Server bootstrap
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   ├── middleware/      # Auth & error handling
│   │   ├── utils/           # Utilities (response helpers)
│   │   └── startup/         # DB & env initialization
│   └── uploads/             # File upload storage
│
└── frontend/        # React SPA
    ├── src/
    │   ├── App.tsx          # Main app router
    │   ├── AppShell.tsx     # Main application shell
    │   ├── api/             # API client functions
    │   ├── components/      # React components
    │   ├── pages/           # Route pages
    │   ├── types/           # TypeScript interfaces
    │   └── utils/           # Helper functions
    └── dist/                # Build output
```

## Backend Architecture

### Server Bootstrap (`server.ts`)

1. **Environment Loading:** Loads `.env` variables with defaults
2. **Database Connection:** Connects to MongoDB via Mongoose
3. **App Initialization:** Creates Express app
4. **Error Handling:** Global handlers for unhandled rejections/exceptions
5. **Server Start:** Listens on port 4000 (or `process.env.PORT`)

### Express App Configuration (`app.ts`)

**Middleware Stack:**
1. **Helmet:** Security headers
2. **CORS:** Cross-origin resource sharing (configurable)
3. **Cookie Parser:** Parse cookies
4. **Body Parsing:** JSON (10MB limit) and URL-encoded
5. **Compression:** Response compression
6. **Morgan:** HTTP request logging
7. **Static Files:** `/uploads` directory served
8. **Rate Limiting:** 120 requests per minute per IP
9. **API Routes:** `/api/*` endpoints
10. **Error Handler:** Global error middleware (must be last)

### Database Models

**User Model:**
- Fields: `name`, `email`, `passwordHash`, `avatarUrl`, `role`
- Roles: `admin`, `user`
- Indexed: `email` (unique)

**Project Model:**
- Fields: `name`, `key` (unique), `description`, `leadId`
- References: `User` (project lead)

**Membership Model:**
- Links users to projects with roles
- Roles: `owner`, `maintainer`, `member`
- Unique index on `(projectId, userId)`

**Issue Model:**
- Fields: `key`, `title`, `description`, `status`, `priority`, `type`, `assigneeId`, `reporterId`, `projectId`
- Status: `todo`, `in-progress`, `peer-review`, `done`
- Priority: `low`, `medium`, `high`, `critical`
- Type: `story`, `bug`, `task`, `epic`
- Text search index on `title`, `description`, `key`

**Comment Model:**
- Fields: `issueId`, `authorId`, `text`
- References: `Issue`, `User`

**File & IssueAttachment Models:**
- File upload metadata and issue-file associations

### Authentication & Authorization

**JWT Authentication:**
- Token stored in `Authorization: Bearer <token>` header or `token` cookie
- Middleware: `auth()` validates token and attaches `req.user`
- Token payload: `{ userId: string, role: string }`

**Authorization:**
- `requireRoles()` middleware for role-based access control
- Project membership checked via `Membership` model

### API Endpoints

**Authentication:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login (returns JWT)
- `GET /api/auth/me` - Get current user

**Users:**
- `GET /api/users/:id` - Get user details
- `PATCH /api/users/:id` - Update user (with avatar upload)

**Projects:**
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

**Membership:**
- `GET /api/projects/:id/members` - List project members
- `POST /api/projects/:id/members` - Add member
- `DELETE /api/projects/:id/members/:userId` - Remove member

**Issues:**
- `GET /api/projects/:id/issues` - List project issues
- `POST /api/projects/:id/issues` - Create issue
- `GET /api/issues/:id` - Get issue details
- `PATCH /api/issues/:id` - Update issue
- `DELETE /api/issues/:id` - Delete issue
- `PATCH /api/issues/:id/status` - Update issue status
- `PATCH /api/issues/:id/assignee` - Update assignee

**Comments:**
- `GET /api/issues/:id/comments` - List comments
- `POST /api/issues/:id/comments` - Create comment
- `PATCH /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

**Attachments:**
- `POST /api/uploads` - Upload file
- `POST /api/issues/:id/attachments` - Attach file to issue
- `DELETE /api/issues/:id/attachments/:attachmentId` - Remove attachment

**Search:**
- `GET /api/search/issues` - Search issues (query params)
- `POST /api/search/issues` - Advanced search (body)
- `GET /api/search/saved` - List saved searches
- `POST /api/search/saved` - Save search query
- `DELETE /api/search/saved/:id` - Delete saved search

**Reports:**
- `GET /api/reports/summary` - Project summary statistics
- `GET /api/reports/throughput` - Issue throughput metrics

### Error Handling

**Async Handler:**
- `asyncHandler()` wrapper catches errors from async route handlers
- Automatically passes errors to Express error handler via `next(err)`
- Prevents server crashes from unhandled promise rejections

**Error Handler Middleware:**
- Handles `ApiError` instances with custom status codes
- Returns JSON: `{ success: false, error: { message, code } }`
- Defaults to 500 for unknown errors

**Response Helpers:**
- `ok(res, data, meta)` - Standard success response
- `ApiError` class - Custom error with status code

### Recent Backend Fixes

1. **Async Error Handling:** Added `asyncHandler` wrapper to all async route handlers to prevent server crashes
2. **Process Error Handlers:** Added global handlers for unhandled rejections/exceptions
3. **Error Propagation:** Errors from async controllers now properly reach error handler middleware

## Frontend Architecture

### Routing (`App.tsx`)

**Routes:**
- `/` - Landing page
- `/login` - Login page
- `/app/*` - Protected application routes (requires auth)

**Authentication Guard:**
- `RequireAuth` component checks for JWT token in localStorage
- Validates token via `/api/auth/me` endpoint
- Redirects to `/login` if unauthorized

### Application Shell (`AppShell.tsx`)

**State Management:**
- Current page/view state
- Selected/editing issues
- Project and issue data
- UI state (sidebar, modals, search)

**Key Features:**
- Multi-page navigation (Dashboard, Kanban, Backlog, Reports, etc.)
- Issue creation/editing
- Search functionality
- Keyboard shortcuts
- Bulk operations

**Page Components:**
- `Dashboard` - Overview with statistics
- `KanbanBoard` - Kanban-style issue board
- `Backlog` - List view of issues
- `IssueDetail` - Issue detail view
- `IssueForm` - Create/edit issue modal
- `ReportingDashboard` - Analytics and reports
- `TeamManagement` - Team member management

### API Client (`api/http.ts`)

**Axios Configuration:**
- Base URL: `http://localhost:4000/api`
- Request interceptor: Adds JWT token from localStorage
- Response interceptor: Extracts error messages

**API Modules:**
- `auth.ts` - Authentication endpoints
- `projects.ts` - Project management
- `issues.ts` - Issue CRUD operations
- `comments.ts` - Comment operations
- `uploads.ts` - File uploads

### Component Structure

**Layout Components:**
- `Sidebar` - Navigation sidebar
- `Header` - Top header bar
- `ThemeToggle` - Dark/light mode toggle

**Feature Components:**
- `Dashboard` - Statistics and recent activity
- `KanbanBoard` - Drag-and-drop issue board
- `Backlog` - Issue list view
- `IssueDetail` - Full issue view
- `IssueForm` - Issue creation/editing form
- `ReportingDashboard` - Analytics dashboard
- `AdvancedSearch` - Search interface
- `BulkOperationsBar` - Bulk action toolbar
- `KeyboardShortcuts` - Shortcuts modal

### State Flow

1. **Initial Load:** AppShell fetches projects → selects first project → loads issues & members
2. **Issue Operations:** Create/update/delete → API call → Update local state
3. **Navigation:** Page changes update `currentPage` state → Renders appropriate component
4. **Search:** Advanced search → API call → Display results

### Recent Frontend Fixes

1. **Dashboard Props:** Fixed missing `issues` prop in Dashboard component fallback cases
2. **Reporting Metrics:** Fixed undefined variable references in ReportingDashboard (replaced `inProgressIssues.length` with `inProgress`)

## Data Flow

### Authentication Flow

1. User submits login form → `POST /api/auth/login`
2. Backend validates credentials → Returns JWT token
3. Frontend stores token in `localStorage` as `uc_auth_token`
4. Subsequent requests include token in `Authorization` header
5. Backend validates token → Attaches user to `req.user`

### Issue Creation Flow

1. User clicks "Create Issue" → Opens `IssueForm`
2. User fills form → Submits
3. Frontend calls `POST /api/projects/:id/issues`
4. Backend validates → Creates issue in MongoDB
5. Backend returns created issue
6. Frontend updates local state → Closes form

### Issue Update Flow

1. User drags issue card → Updates status
2. Frontend calls `PATCH /api/issues/:id/status`
3. Backend updates issue in MongoDB
4. Frontend updates local state → UI reflects change

## Key Features Implemented

### Core Features
- ✅ User authentication (register/login)
- ✅ Project management (CRUD)
- ✅ Issue tracking (CRUD with status/priority/type)
- ✅ Issue comments
- ✅ File attachments
- ✅ Project membership management
- ✅ Search functionality
- ✅ Reporting/Analytics

### UI Features
- ✅ Dashboard with statistics
- ✅ Kanban board view
- ✅ Backlog/list view
- ✅ Issue detail view
- ✅ Advanced search
- ✅ Bulk operations
- ✅ Keyboard shortcuts
- ✅ Dark mode support
- ✅ Responsive design

## Security Features

1. **Password Hashing:** bcryptjs (10 rounds)
2. **JWT Tokens:** Secure token-based authentication
3. **Rate Limiting:** 120 requests/minute per IP
4. **Helmet:** Security headers
5. **CORS:** Configurable origin restrictions
6. **Input Validation:** express-validator on all inputs
7. **File Upload Limits:** 10MB max file size

## Development Setup

### Backend

```bash
cd backend
npm install
# Create .env file with:
# PORT=4000
# MONGO_URI=mongodb://127.0.0.1:27017/uncluttered
# JWT_SECRET=your-secret-key
# CORS_ORIGIN=http://localhost:5173
npm run dev  # Compiles TypeScript and starts server
```

### Frontend

```bash
cd frontend
npm install
npm run dev  # Starts Vite dev server on port 5173
```

## Environment Variables

**Backend (.env):**
- `PORT` - Server port (default: 4000)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `CORS_ORIGIN` - Allowed frontend origin(s)

## Database Schema Summary

- **Users:** Authentication and user profiles
- **Projects:** Project definitions with leads
- **Memberships:** User-project relationships with roles
- **Issues:** Issue tracking with status, priority, type
- **Comments:** Issue comments
- **Files:** Uploaded file metadata
- **IssueAttachments:** Issue-file associations

## API Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE"
  }
}
```

## Notes

- All async route handlers are wrapped with `asyncHandler` to prevent crashes
- MongoDB text search is enabled on Issue model
- File uploads are stored locally in `backend/uploads/` (replace with cloud storage for production)
- JWT tokens expire after 7 days
- Default workflow statuses: `todo`, `in-progress`, `peer-review`, `done`

