# OCP Learning SaaS

A full-stack SaaS learning platform built with React, Vite, Express, MongoDB, Stripe payments, OpenAI AI utilities, and admin dashboards.

## Features

- User auth with JWT and refresh token rotation
- Production-grade backend security: CORS, Helmet, rate limiting, input validation, and MongoDB sanitization
- AI notes generation and vector-based learning engine
- Analytics and admin dashboards for platform monitoring
- Stripe billing with checkout, portal, and webhook subscription sync
- Docker and GitHub Actions CI support

## Local development

1. Install dependencies:

```bash
npm install
cd server
npm install
```

2. Create env files:

- `server/.env` from `server/.env.example`
- `./.env` with frontend overrides if needed

3. Start development servers:

```bash
npm run dev
```

This runs the frontend on `http://localhost:5173` and the backend on `http://localhost:5000`.

## Production build

Build the frontend:

```bash
npm run build
```

Run the backend:

```bash
cd server
npm start
```

## Docker

Build the app image:

```bash
docker build -t ocp-learning-saas:latest .
```

Run with Docker Compose:

```bash
docker compose up --build
```

## Stripe webhook testing

1. Ensure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are set in `server/.env`
2. Run the test harness:

```bash
cd server
npm run test:webhook [event_type] [customer_id]
```

Example:

```bash
npm run test:webhook customer.subscription.created test_customer_1
```

## Notes

- Use `STRIPE_PRICE_STARTER` and `STRIPE_PRICE_PRO` from your Stripe products.
- For OpenAI functionality, set `OPENAI_API_KEY`.
- Admin users are seeded based on `ADMIN_EMAILS`.

## CI / Deploy

- GitHub Actions workflow is provided at `.github/workflows/ci.yml` which installs dependencies and builds the frontend.
- For Docker deployments, ensure you provide environment variables (Stripe keys, `JWT_SECRET`, `MONGO_URI`) via your orchestration platform or `.env` files.

## Troubleshooting

- If webhook tests fail locally, ensure `STRIPE_WEBHOOK_SECRET` matches the signing secret used to generate test headers.
- Node >=18 is recommended for built-in `fetch` used in the webhook test script.
