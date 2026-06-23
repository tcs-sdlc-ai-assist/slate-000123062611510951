# Slate

A calm, private second-brain for knowledge workers. Slate is a single-player note-taking web app that lets you capture, organize, and interlink notes with a block-based editor, bi-directional wiki-links, a knowledge graph, and full-text search — all wrapped in a modern, dark-first design.

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React 18 + Vite (JavaScript), Tailwind CSS, Radix UI, TanStack Query, Zustand, d3 |
| Backend    | FastAPI (Python 3.11+, async)                   |
| Database   | MongoDB 7 (Beanie ODM)                          |
| Auth       | JWT (HS256) + bcrypt                             |
| Dev tools  | Docker & Docker Compose                         |

## Project Structure

```
slate/
├── backend/          # FastAPI API server
├── frontend/         # Vite + React SPA
├── contract/         # Shared API contract
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- **Python 3.11+** and **pip** (backend)
- **Node.js 18+** and **npm** (frontend)
- **Docker** and **Docker Compose** (optional, for containerised dev)
- A running **MongoDB** instance (local via Docker or MongoDB Atlas)

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url> slate
cd slate
```

### 2. Run with Docker Compose (recommended)

The quickest way to start the backend and MongoDB together:

```bash
docker-compose up --build
```

- Backend API: [http://localhost:8000](http://localhost:8000)
- MongoDB: `localhost:27017`

The frontend runs separately via the Vite dev server (see below).

### 3. Run the backend manually

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at [http://localhost:8000](http://localhost:8000).

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server will start at [http://localhost:5173](http://localhost:5173).

## Environment Variables

### Backend (`backend/.env`)

| Variable           | Description                        | Default                  |
| ------------------ | ---------------------------------- | ------------------------ |
| `MONGODB_URL`      | MongoDB connection string          | `mongodb://localhost:27017` |
| `DATABASE_NAME`    | MongoDB database name              | `slate`                  |
| `JWT_SECRET`       | Secret key for signing JWTs        | *(required)*             |
| `JWT_ALGORITHM`    | JWT signing algorithm              | `HS256`                  |
| `JWT_EXPIRY_HOURS` | Token expiry in hours              | `24`                     |
| `ALLOWED_ORIGINS`  | Comma-separated CORS origins       | `http://localhost:5173`  |

### Frontend (`frontend/.env`)

| Variable       | Description              | Default                  |
| -------------- | ------------------------ | ------------------------ |
| `VITE_API_URL` | Backend API base URL     | `http://localhost:8000`  |

## API Contract

The full API contract is documented in [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md). All endpoints are prefixed with `/api`. Authentication uses `Authorization: Bearer <token>` headers.

### Key Endpoints

| Method | Path                          | Description              |
| ------ | ----------------------------- | ------------------------ |
| POST   | `/api/auth/register`          | Register a new user      |
| POST   | `/api/auth/login`             | Log in and receive a JWT |
| GET    | `/api/health`                 | Health check             |
| POST   | `/api/notes`                  | Create a note            |
| GET    | `/api/notes`                  | List / search notes      |
| GET    | `/api/notes/{id}`             | Get a single note        |
| PATCH  | `/api/notes/{id}`             | Update a note            |
| DELETE | `/api/notes/{id}`             | Delete a note            |
| GET    | `/api/notes/{id}/backlinks`   | Get backlinks for a note |
| GET    | `/api/graph`                  | Get the knowledge graph  |
| POST   | `/api/notes/import`           | Import notes (Markdown)  |
| GET    | `/api/notes/export`           | Export notes (Markdown)  |

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
