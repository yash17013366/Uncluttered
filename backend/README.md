# UNCLUTTERED Backend (Node.js + Express + TypeScript + MongoDB)

## Quick start

```bash
cd backend
npm i
# copy env
cp .env.example .env
# start dev server
npm run dev
```

The API will start on http://localhost:${PORT or 4000}/

## Environment variables (.env)

```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/uncluttered
JWT_SECRET=replace-me
CORS_ORIGIN=http://localhost:5173
```

## Folder structure

```
backend/
  package.json
  tsconfig.json
  README.md
  src/
    app.ts
    server.ts
    startup/
      env.ts
      db.ts
    middleware/
      auth.ts
      errorHandler.ts
    routes/
      index.ts
    controllers/
      auth.controller.ts
      users.controller.ts
      projects.controller.ts
      issues.controller.ts
      search.controller.ts
      reports.controller.ts
    models/
      User.ts
      Project.ts
      Issue.ts
      Other.ts
    utils/
      response.ts
  uploads/            # created at runtime by multer
```

## Notes
- JWT is accepted via `Authorization: Bearer <token>` header (or cookie named `token` if you wire it in).
- All list endpoints support `?page=&limit=`. Default `page=1`, `limit=20`.
- Text search is backed by a MongoDB text index on `Issue.title`, `Issue.description`, and `Issue.key`.
- File uploads are stored locally under `uploads/` for development. Replace with S3/GCS by swapping the upload handler.
- RBAC:
  - Project membership is tracked in `Membership` with roles `owner`, `maintainer`, `member`.
  - Sample role middleware scaffold exists; extend per route as needed.

## Seed / Admin
Add a user with role `admin` directly in Mongo if you need initial elevated privileges.


