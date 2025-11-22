# Express Backend Template

Production-ready Express + TypeScript starter that includes auth, Swagger docs, Sequelize, Sentry, cron, Redis, mailer, and opinionated tooling. Use this as a template to spin up new backends with sensible defaults and a predictable project layout.

## What’s inside

- Express 5 with TypeScript and tsx for fast dev reloads
- Sequelize ORM (MySQL) with migration support
- JWT-based auth plus magic links and password reset flows
- Swagger (`/api-docs`) generated from JSDoc annotations
- Sentry instrumentation, Winston logging with rotation
- Redis, mailer, cron scheduler, i18n, and file uploads
- ESLint + Prettier and path aliases for clean imports

## Quick start

1) Install dependencies
```bash
npm install
```

2) Create your environment file
```bash
cp .env.example .env
```
Fill in database credentials, Redis/mail settings, and auth secrets.

3) Generate strong secrets
```bash
# DB passwords (MYSQL_ROOT_PASSWORD, DB_PASSWORD)
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"

# JWT and reset secrets (ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, PASSWORD_RESET_SECRET)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Paste the values into `.env`.

4) Run the API
```bash
npm run dev   # watch mode
# or
npm run build && npm start
```

## Docker workflow

Run the stack (API + MySQL + Redis) in containers:
```bash
docker compose -f compose/docker-compose.yml up --build
```

## Database

- Migrations: `npm run migrate` (uses `src/config/config.js`, `src/migrations`, `src/models`)
- Default DB settings live in `.env.example`; adjust for your environment.

## API docs

Swagger UI lives at `/api-docs` (e.g., `http://localhost:8000/api-docs`). Update model and route JSDoc blocks to keep the docs in sync.

## Scripts

- `npm run dev` – start in watch mode
- `npm run build` – type-check and compile to `dist`
- `npm start` – run compiled app
- `npm run migrate` – run Sequelize migrations
- `npm run lint` – lint with project rules

## Project layout

- `src/app.ts` – application bootstrap
- `src/config` – env, Sequelize, logging, Sentry, cors
- `src/models` – Sequelize models
- `src/routes` / `src/controllers` – HTTP routes and handlers
- `src/middleware` – shared Express middleware
- `src/utils` – helpers (associations, seeding, etc.)
- `src/lang` – i18n resources

Use this template as a starting point: fork it, trim features you don't need, and extend the stack for your own backend services.
