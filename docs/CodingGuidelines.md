# Project Coding Guidelines

This document defines all coding, branching, and contribution rules for the project.

---

## 1. Repository Structure

### Backend (Express.js)

* `controllers/` – request handling (PascalCase)
* `services/` – business logic (PascalCase)
* `models/` – Sequelize models
* `routes/`
* `middlewares/`
* `config/`
* `lib/` – backend utilities

### Testing

* Tests live **outside** `src/`
* Structure mirrors the codebase:

  * `/test`

---

## 2. Naming Conventions

### Backend

* Controllers, services, and classes: **PascalCase**
* Variables & functions: **camelCase**
* Environment variables: `UPPER_SNAKE_CASE`
* Model names: singular **PascalCase**

---

## 3. Branching Strategy

### Branch Names

```
feature/ISSUE_#<issue-number>_short-description
bugfix/ISSUE_#<issue-number>_short-description
hotfix/ISSUE_#<issue-number>_short-description
```

### Workflow

1. Branch from `dev`
2. Implement changes
3. Open MR targeting `dev`
4. After review → merge into `dev`
5. For release:

   * Merge `dev` → `main`
   * Create release & git tag

---

## 4. Commit Guidelines

### Commit Format

```
ISSUE#<issue-number> short description
```

### Examples

* `ISSUE#123 add trip creation screen`
* `ISSUE#98 correct crew logic`

---

## 5. Versioning & Releases

* Versioning happens on `dev` before merging to `main`
* Follow **Semantic Versioning** (`MAJOR.MINOR.PATCH`)
* After merging into `main`, create a tag:

```
v1.0.0
```

---

## 6. Code Style & Formatting

### General Rules

* Use ESLint + Prettier
* No commented-out code
* No duplicated logic
* Extract reusable utilities and components
* Follow the documented repository structure

### Backend

* Controllers must be thin; use services for business logic
* Use async/await
* Validate payloads
* Never log sensitive data
* Do not use raw SQL unless required

---

## 7. API Documentation (Swagger)

The backend uses **auto-generated Swagger documentation**.

### Requirements:

* All controllers must include proper **JSDoc/TSdoc comments** above each route handler.
* Every route must include:

  * Summary
  * Description
  * Parameter definitions
  * Body schema
  * Response schemas
  * Auth requirements (if applicable)

Swagger will automatically generate the API docs from these comments.

---

## 8. Function Documentation

Every function (frontend & backend) must include:

* A short description
* Explanation of parameters
* Return type / description
* Error cases (if relevant)

### Example:

```ts
/**
 * Calculates the total distance of a trip.
 * @param {TripSegment[]} segments - The segments of the trip
 * @returns {number} The total distance in kilometers
 */
```

---

## 9. API & Data Layer

### REST Guidelines

* Clean, predictable endpoints
* Typed request/response models
* Consistent error format
* Centralized error handling middleware

### Sequelize

* Use migrations for database changes
* Keep associations explicit
* Use transactions where necessary
* Default to camelCase fields (unless configured otherwise)

## 10. Pull Request Requirements

Each PR must include:

* Clear description
* Linked issue number
* Screenshots for UI changes
* Notes on breaking changes
* Green tests + linting

At least **one reviewer** must approve the PR.

---

## 11. Additional Guidelines

* Never push directly to `main` or `dev`
* Keep dependencies minimal
* Respect environment-specific configs
* Ensure security best practices
* Perform manual QA on critical features

---

## 12. Documentation

* New components, APIs, and utilities must be documented.
* Update README or other docs when introducing new environment variables or workflows.

These guidelines help maintain a structured workflow and high code quality across the entire project. Every contributor is responsible for following them.
