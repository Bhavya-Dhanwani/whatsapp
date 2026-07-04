# Whatsapp

A full-stack, WhatsApp-Web–style chat application with 1-to-1 and group chat,
realtime messaging over Socket.IO, delivery/read ticks, refresh-token auth, user
search, and **direct-to-ImageKit** media uploads (profile pictures, group
avatars, and chat images) authenticated by the server.

```
02whatsapp/
├── client/   # React + Vite frontend (feature-based four-layer architecture)
├── server/   # Node + Express + Socket.IO + MongoDB backend
└── docker-compose.yml
```

## Features

- **Auth** — register/login, JWT access token (kept in Redux memory) + rotating
  refresh token stored in an httpOnly cookie, with per-device sessions and silent
  refresh on load.
- **Chats** — 1-to-1 and group conversations, chat list with last-message preview.
- **Messages** — realtime send/receive, optimistic UI, old-message pagination
  ("load older messages"), text and image messages.
- **Ticks** — single grey (sent), double grey (delivered), double blue (read),
  computed per-recipient so group ticks are correct.
- **Presence & typing** — online/last-seen and live typing indicators.
- **User search** — find people by name or `@username`.
- **Media via ImageKit** — the browser uploads directly to ImageKit using
  server-generated auth params; only file metadata is stored in MongoDB. The
  private key never leaves the backend.

## Tech stack

**Backend:** Node, Express, Socket.IO, MongoDB/Mongoose, JWT, Pino, Morgan, Zod
(env validation), express-validator, ImageKit SDK, Docker.

**Frontend:** React (Vite), Redux Toolkit, TanStack Query, React Router (data
router), Axios, socket.io-client, CSS Modules, React Icons.

---

## Media upload flow (ImageKit)

1. Frontend requests `GET /api/uploads/auth` (protected).
2. Backend signs upload params with the **private key** and returns
   `{ token, expire, signature, publicKey, urlEndpoint }`.
3. Frontend uploads the file **directly to ImageKit** with those params
   (`useImageKitUpload` hook).
4. ImageKit returns file metadata `{ fileId, url, thumbnailUrl, name, size }`.
5. Frontend sends that metadata to the backend (profile update, group update, or
   as a chat message), which stores it in MongoDB.

The same reusable hook powers profile pictures, group avatars, and chat images.

---

## Getting started

### Prerequisites

- Node 20+
- MongoDB (local or via the provided Docker Compose)
- An ImageKit account (public key, private key, URL endpoint)

### 1. Backend

```bash
cd server
cp .env.example .env      # fill in Mongo URI, JWT secrets, ImageKit keys
npm install
npm run dev               # http://localhost:8000
```

### 2. Frontend

```bash
cd client
cp .env.example .env      # optional; dev proxy targets :8000 by default
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` and `/socket.io` to the backend, so no CORS
setup is needed in development.

### 3. Docker (backend + MongoDB)

From the project root, provide the ImageKit + JWT env vars (e.g. in a root
`.env`) and run:

```bash
docker compose up --build
```

This starts MongoDB and the backend server. Run the client separately with
`npm run dev` (pointing `VITE_API_URL` at the server).

---

## API overview

| Method | Endpoint                    | Description                          |
| ------ | --------------------------- | ------------------------------------ |
| POST   | `/api/auth/register`        | Create account                       |
| POST   | `/api/auth/login`           | Log in                               |
| POST   | `/api/auth/refresh`         | Rotate tokens (uses cookie)          |
| POST   | `/api/auth/logout`          | Revoke session                       |
| GET    | `/api/auth/me`              | Current user                         |
| GET    | `/api/users/search?q=`      | Search users                         |
| PATCH  | `/api/users/me`             | Update profile (name/about/avatar)   |
| GET    | `/api/chats`                | List my chats                        |
| POST   | `/api/chats/direct`         | Open/create a 1-to-1 chat            |
| POST   | `/api/chats/group`          | Create a group                       |
| PATCH  | `/api/chats/:id`            | Update a group (name/avatar)         |
| GET    | `/api/messages/:chatId`     | Paginated history (`before`, `limit`)|
| POST   | `/api/messages/:chatId`     | Send message (REST fallback)         |
| GET    | `/api/uploads/auth`         | ImageKit upload auth params          |

### Socket.IO events

`message:send` · `message:new` · `message:delivered` · `message:read` ·
`message:status` · `typing:start` · `typing:stop` · `presence:update` ·
`chat:activity`

---

## Architecture notes

**Backend** follows a layered structure: `config → shared (utils/middlewares/
models/dao) → modules (controller/service/router/validator) → sockets`. Services
hold business logic; DAOs isolate Mongoose queries; the socket handlers reuse the
same services as the REST controllers.

**Frontend** uses a feature-based four-layer architecture: each feature has
`api/` (HTTP calls), `hooks/` (TanStack Query + logic), `state/` (Redux slices),
and `ui/` (components + CSS Modules). Server state lives in React Query; auth and
realtime UI state live in Redux; realtime events patch the query cache in place.
