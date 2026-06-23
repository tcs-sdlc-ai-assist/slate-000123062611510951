# Slate — API Contract

This document is the single source of truth for the HTTP interface between the Slate frontend and backend. Both tiers **must** conform to every detail below. Any change requires updating this file first.

---

## 1. General Conventions

| Concern                | Value                                                        |
| ---------------------- | ------------------------------------------------------------ |
| **Base path**          | `/api`                                                       |
| **Trailing slashes**   | **No** trailing slash on any endpoint (e.g. `/api/notes`, not `/api/notes/`) |
| **Content-Type**       | `application/json` for all request and response bodies       |
| **Error shape**        | `{ "detail": "<string>" }` (FastAPI default)                 |
| **Auth header**        | `Authorization: Bearer <token>`                              |
| **Token storage key**  | `authToken` (localStorage)                                   |
| **Frontend env var**   | `VITE_API_URL` — dev default: `http://localhost:8000`        |
| **Backend CORS origin**| Read from `ALLOWED_ORIGINS` env var — dev default: `http://localhost:5173` |

---

## 2. Pagination Shape

All list endpoints return a **wrapper object**, never a bare array:

```json
{
  "items": [ ... ],
  "total": 42,
  "limit": 20,
  "offset": 0
}
```

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `items`  | `T[]`    | Page of results                      |
| `total`  | `int`    | Total matching records               |
| `limit`  | `int`    | Requested page size (max **100**)    |
| `offset` | `int`    | Zero-based starting index            |

**Max page size:** The backend caps `limit` at **100** and rejects any larger value with `422 Unprocessable Entity`. The frontend must never request a `limit` greater than 100.

---

## 3. Data Shapes

### 3.1 Note

```json
{
  "id": "string",
  "title": "string",
  "blocks": [
    { "type": "text | heading | list | code | quote", "text": "string" }
  ],
  "tags": ["string"],
  "links": ["noteId"],
  "pinned": false,
  "updatedAt": "ISO-8601",
  "createdAt": "ISO-8601"
}
```

### 3.2 User (public projection)

```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "theme": "dark | light"
}
```

### 3.3 Graph

```json
{
  "nodes": [{ "id": "string", "title": "string" }],
  "edges": [{ "source": "noteId", "target": "noteId" }]
}
```

### 3.4 Backlink

```json
{ "id": "string", "title": "string" }
```

---

## 4. Public Endpoints (no auth required)

The following endpoints do **not** require an `Authorization` header:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET  /api/health`

All other endpoints require a valid Bearer token.

---

## 5. Endpoint Reference

### 5.1 Health

#### `GET /api/health`

Returns `200 OK`.

```json
{ "status": "ok" }
```

---

### 5.2 Authentication

#### `POST /api/auth/register`

Register a new user account.

**Request body:**

```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "theme": "dark"          // optional, default "dark"
}
```

**Response `201 Created`:**

```json
{
  "token": "jwt-string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "theme": "dark"
  }
}
```

**Errors:** `400` invalid input, `409` email already registered.

---

#### `POST /api/auth/login`

Authenticate and receive a token.

**Request body:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Response `200 OK`:**

```json
{
  "token": "jwt-string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "theme": "dark"
  }
}
```

**Errors:** `401` invalid email or password.

---

### 5.3 Notes

All notes endpoints require authentication.

#### `POST /api/notes`

Create a new note.

**Request body:** Partial `Note` (title required; blocks, tags, links, pinned optional).

**Response `201 Created`:** Full `Note` object.

---

#### `GET /api/notes`

List and search notes for the authenticated user.

**Query parameters:**

| Param    | Type   | Default | Description                     |
| -------- | ------ | ------- | ------------------------------- |
| `q`      | string | `""`    | Full-text search query          |
| `tag`    | string | `""`    | Filter by tag                   |
| `limit`  | int    | `20`    | Page size (1–100)               |
| `offset` | int    | `0`     | Zero-based offset               |

**Response `200 OK`:**

```json
{
  "items": [ Note, ... ],
  "total": 42,
  "limit": 20,
  "offset": 0
}
```

---

#### `GET /api/notes/{id}`

Get a single note by ID.

**Response `200 OK`:** Full `Note` object.

**Errors:** `404` note not found.

---

#### `PATCH /api/notes/{id}`

Update a note (partial update).

**Request body:** Any subset of `Note` fields (title, blocks, tags, links, pinned).

**Response `200 OK`:** Full updated `Note` object.

**Errors:** `404` note not found.

---

#### `DELETE /api/notes/{id}`

Delete a note.

**Response `204 No Content`:** Empty body.

**Errors:** `404` note not found.

---

#### `GET /api/notes/{id}/backlinks`

Get all notes that link to the given note.

**Response `200 OK`:**

```json
[
  { "id": "string", "title": "string" },
  ...
]
```

**Errors:** `404` note not found.

---

### 5.4 Graph

#### `GET /api/graph`

Get the knowledge graph for the authenticated user.

**Query parameters:**

| Param            | Type   | Default | Description                          |
| ---------------- | ------ | ------- | ------------------------------------ |
| `active_note_id` | string | `""`    | Optional ID of the currently active note |

**Response `200 OK`:**

```json
{
  "nodes": [{ "id": "string", "title": "string" }],
  "edges": [{ "source": "noteId", "target": "noteId" }]
}
```

---

### 5.5 Import / Export

#### `POST /api/notes/import`

Import notes from Markdown.

**Request body:**

```json
{
  "markdown": "string"
}
```

**Response `201 Created`:**

```json
{
  "imported": 3,
  "errors": ["string if any"]
}
```

---

#### `GET /api/notes/export`

Export all notes as Markdown.

**Response `200 OK`:**

```json
{
  "markdown": "string"
}
```

---

## 6. Authentication Contract Summary

| Concern              | Value                                                      |
| -------------------- | ---------------------------------------------------------- |
| Algorithm            | HS256                                                      |
| Signing secret       | `JWT_SECRET` env var (must be non-empty)                   |
| Token expiry         | 24 hours                                                   |
| Transport            | `Authorization: Bearer <token>` header                     |
| Frontend storage key | `authToken` in `localStorage`                              |
| Token issuer         | Backend only — the frontend **never** mints tokens         |
| Login `401` handling | Show inline error ("Invalid email or password"); do **not** redirect or clear token on a login/register `401` |

---

## 7. CORS & Environment

| Variable          | Tier     | Dev Default                |
| ----------------- | -------- | -------------------------- |
| `VITE_API_URL`    | Frontend | `http://localhost:8000`    |
| `ALLOWED_ORIGINS` | Backend  | `http://localhost:5173`    |
| `MONGODB_URL`     | Backend  | `mongodb://localhost:27017`|
| `DATABASE_NAME`   | Backend  | `slate`                    |
| `JWT_SECRET`      | Backend  | *(must be set, non-empty)* |
| `JWT_ALGORITHM`   | Backend  | `HS256`                    |
| `JWT_EXPIRY_HOURS`| Backend  | `24`                       |
