# Welcome to My Fullstack Blog

---

## Task

The challenge is to build a complete, production-style fullstack blog application from scratch using a **React** frontend and an **Express** backend. Beyond simple CRUD, the goal is to implement real end-to-end security across the client-server boundary:

- Users must be able to register, log in, log out, and persist their authenticated session across page refreshes.
- Authenticated users must be able to create, edit, and delete blog posts with optional cover image uploads.
- Strict authorization must be enforced on the backend so users can only modify their own posts, while an admin user can manage all posts and view all registered users.
- The frontend must protect mutation routes and gracefully handle expired or invalid authentication tokens.

## Description

I solved this by building a monorepo-style fullstack application with **React + Vite + TypeScript** on the client side and **Express + Prisma + SQLite + TypeScript** on the server side.

### Architecture & Key Features

- **End-to-End Authentication:** User registration hashes passwords with `bcrypt` before saving them to SQLite via Prisma. Login verifies credentials and returns a signed JWT containing `userId` and `role`. On app startup, `GET /api/auth/me` restores the user session from the stored token. `passwordHash` is explicitly excluded from every API response using Prisma `select`.
- **Protected Routes & Session Management:** On the frontend, `AuthContext` manages auth state globally and `ProtectedRoute` guards creation, editing, and admin pages. The API fetch wrapper (`client/src/api.ts`) automatically attaches the `Authorization: Bearer <token>` header and intercepts `401` responses (excluding login/register) by clearing stale tokens and dispatching a custom `auth:expired` event.
- **Role-Based Access Control & Ownership:** On the backend, `authMiddleware` validates the JWT on protected routes and `adminMiddleware` restricts `/api/admin/*` routes to users with `role === "admin"`. Both `PUT /api/posts/:id` and `DELETE /api/posts/:id` verify strict ownership (`existing.authorId !== req.user!.userId && req.user!.role !== "admin"`), returning `403 Forbidden` if unauthorized.
- **Blog Post CRUD & Image Uploads:** A full REST API (`/api/posts`) backed by Prisma ORM with one-to-many `User` -> `Post` relations. Cover images are uploaded as `multipart/form-data` using `multer` (restricted to JPEG, PNG, and WebP up to 5MB), saved with unique filenames inside `server/uploads/`, and served statically from `/uploads`. The frontend provides an image preview before upload, and the backend automatically deletes old image files from disk when a post's image is replaced or when a post is deleted (`deleteImageFile`).
- **Admin Dashboard:** Accessible only to admins, providing an overview of all registered users (with post counts) and all posts (including unpublished drafts), with the ability to toggle `published` status and edit or delete any post.
- **UI & Styling:** Responsive dark-mode interface built with Tailwind CSS v4 and React Router.

### Project Structure

```text
my-fullstack-blog/
├── client/
│   ├── src/
│   │   ├── components/     # Navbar, ProtectedRoute
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Home, PostDetail, CreatePost, EditPost, Login, Register, Admin
│   │   ├── api.ts          # API fetch wrapper with JWT & 401 handling
│   │   ├── types.ts        # Shared TypeScript interfaces
│   │   ├── App.tsx         # Routes & layout
│   │   └── index.css       # Tailwind CSS entry
│   └── package.json
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma   # User and Post models
│   │   └── seed.ts         # Sample admin, user, and posts
│   ├── src/
│   │   ├── middleware/     # authMiddleware, adminMiddleware, upload (multer)
│   │   ├── routes/         # auth.ts, posts.ts, admin.ts
│   │   ├── prisma.ts       # Shared PrismaClient instance
│   │   └── index.ts        # Express server entry
│   ├── uploads/            # Uploaded cover images (gitignored)
│   └── package.json
└── package.json            # Root scripts (concurrently)
```

### Database Schema

Defined in `server/prisma/schema.prisma` using SQLite:

- **User:** `id` (Int, PK), `email` (String, unique), `username` (String, unique), `passwordHash` (String), `role` (String, default `"user"`), `createdAt` (DateTime), `posts` (Post[]).
- **Post:** `id` (Int, PK), `title` (String), `content` (String), `imageUrl` (String?), `published` (Boolean, default `true`), `authorId` (Int, FK -> User.id), `createdAt` (DateTime), `updatedAt` (DateTime).

## Installation

Clone the repository and install dependencies for the root, server, and client:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Create `server/.env` with your environment variables:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=5000
```

Run Prisma database migrations and seed sample data (admin account, regular user account, and initial posts):

```bash
cd server
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
cd ..
```

## Usage

Start both the frontend and backend servers simultaneously from the root directory:

```bash
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

### Seeded Test Accounts

| Role  | Email            | Password   |
| ----- | ---------------- | ---------- |
| Admin | `admin@blog.com` | `admin123` |
| User  | `user@blog.com`  | `user123`  |

### API Endpoints

| Method   | Endpoint                      | Auth            | Description                                                   |
| -------- | ----------------------------- | --------------- | ------------------------------------------------------------- |
| `POST`   | `/api/auth/register`          | Public          | Register a new user, hash password, return JWT + user         |
| `POST`   | `/api/auth/login`             | Public          | Verify credentials, return JWT + user                         |
| `GET`    | `/api/auth/me`                | Required        | Return the currently authenticated user from the token        |
| `GET`    | `/api/posts`                  | Public          | List all published posts (newest first) with author username  |
| `GET`    | `/api/posts/:id`              | Public          | Get a single post by ID with author details                   |
| `POST`   | `/api/posts`                  | Required        | Create a post (`multipart/form-data`, optional `image` field) |
| `PUT`    | `/api/posts/:id`              | Author or Admin | Update a post and optionally replace its cover image          |
| `DELETE` | `/api/posts/:id`              | Author or Admin | Delete a post and remove its uploaded image file              |
| `GET`    | `/api/admin/users`            | Admin           | List all users with their post counts                         |
| `GET`    | `/api/admin/posts`            | Admin           | List all posts (including unpublished drafts)                 |
| `PATCH`  | `/api/admin/posts/:id/toggle` | Admin           | Toggle a post's `published` status                            |

### Testing Protected Endpoints

Unauthenticated requests to protected routes are rejected by the backend:

```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"This should fail without a token."}'
```

Expected response: `401 Unauthorized` with `{"error":"Authentication required"}`.

### The Core Team

Aykhan Akhundov

<span><i>Made at <a href='https://qwasar.io'>Qwasar SV -- Software Engineering School</a></i></span>
<span><img alt='Qwasar SV -- Software Engineering School's Logo' src='https://storage.googleapis.com/qwasar-public/qwasar-logo_50x50.png' width='20px' /></span>
