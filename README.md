# OCP Learning SaaS (HTML/CSS/JS + Node.js + MySQL)

This project is now structured as:
- Frontend: Vanilla `HTML`, `CSS`, `JavaScript` in `frontend/`
- Backend: `Node.js + Express` in `server/`
- Database: `MySQL`

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

1. Install dependencies:

```bash
npm run setup
```

2. Create env:
- Copy `server/.env.example` to `server/.env`
- Set a strong `JWT_SECRET` (required at startup)

3. Create database schema:

```bash
mysql -u root -p < server/db/schema.sql
```

4. Run app:

```bash
npm run dev
```

Open: `http://localhost:5000`

## Scripts

- `npm run setup` - install root + server dependencies
- `npm run dev` - run server in development mode
- `npm run start` - run server in production mode
- `npm run check` - syntax-check backend entrypoint

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `GET /api/modules`
- `POST /api/modules/:id/progress`
- `GET /api/notes`
- `POST /api/notes`

## Docker

```bash
docker compose up --build
```
