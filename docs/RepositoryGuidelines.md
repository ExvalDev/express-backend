# **Unified Repository Structure Guide (Monorepo: Frontend + Backend)**

---

# **1. Overview**

The repository contains:

* A **Backend** service written in TypeScript using Express, Sequelize and JWT auth. Code compiles into **dist/**.

# **2. Structure**

Backend folder path: **/backend**

## **2.1 Toolchain & Key Packages**

* **TypeScript (**tsc**), **tsconfig-paths**, **tsc-alias
* Express, body-parser, CORS
* Sequelize + Postgresql
* node-cron
* Winston + daily rotate
* **Swagger (**swagger-jsdoc**, **swagger-ui-express**)**
* Multer for uploads
* Nodemailer + Handlebars
* ESLint, Prettier

## **2.2 Folder Layout**

```
/backend
├── Dockerfile
├── dist/                     # Compiled JS (never edited)
├── logs/                     # Winston output
├── public/                   # Static files served by Express
├── docs/                     # Backend-specific docs
├── src/
│   ├── app.ts                # Composition root
│   ├── config/               # DB, logging, i18n, queues
│   ├── controllers/          # Express controllers
│   ├── lang/                 # i18n dictionaries
│   ├── middleware/           # Auth, localization, error handling
│   ├── migrations/           # Sequelize migrations
│   ├── models/               # Sequelize models
│   ├── routes/               # Express routers
│   ├── services/             # Cron, queues, mail, push
│   ├── static/               # Templates for responses
│   ├── types/                # Shared TS types
│   └── utils/                # Helpers, validation, JWT helpers
└── package.json
```

## **2.3 Architectural Principles**

* **Composition Root** located in **app.ts** bootstraps middleware, routes, cron jobs, error handlers.
* **Class-based controllers** with clear error propagation.
* **Global error handler** ensures translational consistency
* **Services** encapsulate business logic, cron, queues, and 3rd-party integrations.
* **Routes** enforce middleware ordering
* **i18n** integrated from request-level to controllers.

# **3. Deployment**

* Backend builds into a **Node container** using **Dockerfile**.
* Compose stack can serve backend API
* CI/CD should:
  1. Install & build backend
  2. Build Docker images
  3. Push & deploy
