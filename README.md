# API Testing Sandbox

A production-quality REST API built to demonstrate comprehensive test automation patterns. This project showcases **dual test coverage** with both **Playwright** and **Cypress** testing the same API endpoints — a pattern commonly used in enterprise QA environments.

It also serves as a reference for production test-automation patterns relevant to forward-deployed engineering: CI quality gates, enforced coverage thresholds, and the same behavioral assertions maintained across two E2E frameworks.

## What This Demonstrates

| Pattern | Implementation |
|---------|---------------|
| **REST API Design** | Express.js with proper route structure, validation, error handling |
| **Authentication** | JWT-based auth with bcrypt password hashing |
| **Input Validation** | Middleware-level validation with descriptive error messages |
| **Pagination & Filtering** | Page/limit params, status filters, text search |
| **Rate Limiting** | Express-rate-limit for API protection |
| **Security Headers** | Helmet.js for standard security headers |
| **OpenAPI Docs** | Auto-generated Swagger UI at `/api-docs` |
| **Playwright API Testing** | 15+ API tests covering auth, CRUD, edge cases, rate limiting |
| **Cypress API Testing** | Parallel test suite with identical coverage |
| **Unit Testing** | Jest + Supertest with coverage thresholds |
| **CI/CD** | GitHub Actions matrix across Node 18/20/22 |

## Tech Stack

- **Backend:** Node.js, Express
- **Auth:** JWT, bcryptjs
- **Security:** Helmet, CORS, express-rate-limit
- **Docs:** Swagger UI Express
- **Unit Tests:** Jest, Supertest
- **E2E Tests:** Playwright, Cypress
- **CI:** GitHub Actions

## Architecture

```mermaid
flowchart LR
    subgraph Suites["Test Suites"]
        J["Jest + Supertest (unit)"]
        P["Playwright (API)"]
        C["Cypress (API)"]
    end

    CI["GitHub Actions CI<br/>Node 18/20/22 matrix"] --> J
    CI --> P
    CI --> C

    subgraph Server["Express Server"]
        MW["Helmet / CORS /<br/>rate limiting"] --> AUTH["JWT auth middleware"]
        AUTH --> VAL["Validation middleware"]
        VAL --> R["Routes: /api/auth, /api/tasks"]
        R --> STORE[("In-memory task store")]
    end

    J --> MW
    P --> MW
    C --> MW
    SW["Swagger UI (/api-docs)"] -.documents.-> R
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env

# 3. Start the server
npm run dev

# 4. Open Swagger docs
open http://localhost:3000/api-docs
```

## Running Tests

```bash
# Run everything (unit + Playwright + Cypress)
npm test

# Run individually
npm run test:jest       # Unit tests with coverage
npm run test:playwright # Playwright API tests
npm run test:cypress    # Cypress API tests (headless)
npm run test:cypress:open # Cypress interactive mode
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | No | Health check |
| POST | `/api/auth/login` | No | Login (demo: `demo@example.com` / `password123`) |
| POST | `/api/auth/register` | No | Register new user |
| GET | `/api/tasks` | Yes | List tasks (paginated, filterable, searchable) |
| GET | `/api/tasks/:id` | Yes | Get single task |
| POST | `/api/tasks` | Yes | Create task |
| PATCH | `/api/tasks/:id` | Yes | Update task |
| DELETE | `/api/tasks/:id` | Yes | Delete task |

### Query Parameters for GET /api/tasks

- `page` — Page number (default: 1)
- `limit` — Items per page, max 100 (default: 10)
- `status` — Filter by: `todo`, `in-progress`, `done`
- `search` — Full-text search in task titles

## Test Coverage Highlights

### Playwright Tests (`tests/playwright/`)
- Health check validation
- Auth flow (login success/failure, registration)
- Full CRUD operations
- Pagination, filtering, search
- Input validation (400 responses)
- 404 handling for missing resources
- Rate limiting (429 responses)

### Cypress Tests (`tests/cypress/`)
- Mirrors Playwright coverage with Cypress syntax
- Demonstrates API testing in both frameworks
- Uses `cy.request()` for direct API calls

### Unit Tests (`tests/unit/`)
- Jest + Supertest for fast feedback
- In-memory store reset between tests
- Coverage thresholds enforced in CI

## CI/CD

GitHub Actions runs the full test matrix on every push:

1. **Unit Tests** across Node.js 18, 20, 22
2. **Playwright Tests** (installs browsers automatically)
3. **Cypress Tests** (headless mode)

All three jobs run in parallel after unit tests pass.

## Why Dual Coverage?

In enterprise environments, different teams often prefer different tools:
- **Playwright** — Fast, reliable, great for full-stack E2E
- **Cypress** — Excellent developer experience, rich ecosystem

This project proves I can write comprehensive tests in **both** frameworks and maintain quality across the stack.

## Related

- [developers-universe-1](https://github.com/developers-universe-1) — FDE profile: case studies, post-mortems, production AI evals
- [agentic-revenue-intelligence](https://github.com/developers-universe-1/agentic-revenue-intelligence)
- [agentic-sales-engine](https://github.com/developers-universe-1/agentic-sales-engine)
- [agentic-outreach-engine](https://github.com/developers-universe-1/agentic-outreach-engine)
- [agentic-demand-engine](https://github.com/developers-universe-1/agentic-demand-engine)
