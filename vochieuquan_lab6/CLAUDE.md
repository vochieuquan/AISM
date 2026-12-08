# CLAUDE.md - Developer Context for AISM QA Hub

## 1. Project Summary
AISM QA Hub is an AI-powered QA orchestration platform designed to streamline test case management, triage execution logs, and reduce flaky test triage time. It provides a centralized repository for QA engineers and leads to manage test cases, organize suites, and monitor test coverage metrics. See [docs/PRD.md](docs/PRD.md) for full product specifications, user stories, and acceptance criteria.

## 2. Tech Stack
- **Architecture**: Full-stack Monorepo using npm workspaces (`client`, `server`).
- **Frontend (`client/`)**: React 18, TypeScript, Vite.
- **Backend (`server/`)**: Node.js, Express, TypeScript, tsx runtime.
- **Database & ORM**: SQLite (`dev.db`), Prisma ORM (`@prisma/client`).
- **Validation**: Zod (for runtime API input validation).
- **Communication**: REST API with JSON payload, Vite reverse proxy (`/api`).

## 3. Exact Commands
Execute all commands from the repository root:
- `npm install` : Install all dependencies across client, server, and root.
- `npm run dev` : Concurrently start both backend (port 3000) and frontend (port 5173).
- `npm run dev -w server` : Start the Express backend with hot reloading via tsx.
- `npm run dev -w client` : Start Vite development server for the React frontend.
- `npm run db:push -w server` : Push Prisma schema directly to SQLite database (`dev.db`).
- `npm run db:generate -w server` : Generate Prisma Client code after schema updates.
- `npm run db:migrate -w server` : Apply Prisma migrations in production/staging.
- `npm run build` : Build both frontend and backend for production.
- `npm run lint` : Run TypeScript and ESLint checks across all workspaces.
- `npm test` : Run automated test suites across workspaces.

## 4. Folder Structure
```
vochieuquan_lab2/
├── docs/                     # Product requirements & documentation
│   └── PRD.md               # PRD v1 with User Stories and MoSCoW
├── client/                   # Frontend workspace
│   ├── src/
│   │   ├── api/             # API client helpers (testcase.api.ts)
│   │   ├── pages/           # Page components (TestCaseManager.tsx)
│   │   ├── App.tsx          # Main React application shell
│   │   └── main.tsx         # Application entry point
│   ├── index.html           # HTML template
│   ├── vite.config.ts       # Vite configuration with /api proxy
│   └── tsconfig.json        # Frontend TypeScript config
├── server/                   # Backend workspace
│   ├── prisma/
│   │   └── schema.prisma    # Prisma schema (SQLite & TestCase model)
│   ├── src/
│   │   ├── routes/          # Express route handlers (testcase.routes.ts)
│   │   ├── schemas/         # Zod validation schemas (testcase.schema.ts)
│   │   └── index.ts         # Express server entry point & middleware
│   └── tsconfig.json        # Backend TypeScript config
├── .env.example             # Example environment variables template
├── .gitignore               # Ignored files (node_modules, dev.db, .env)
├── CLAUDE.md                # Agent & developer context guidelines
├── package.json             # Root monorepo workspace configuration
└── README.md                # Getting started and setup guide
```

## 5. Coding Conventions
- **REST Endpoints**: Strictly adhere to RESTful standards for TestCase:
  - `GET /api/testcases` -> 200 OK (Array of test cases)
  - `GET /api/testcases/:id` -> 200 OK or 404 Not Found
  - `POST /api/testcases` -> 201 Created or 400 Bad Request
  - `PUT /api/testcases/:id` -> 200 OK or 400 / 404
  - `DELETE /api/testcases/:id` -> 200 OK / 204 No Content or 404
- **Error Format**: All API validation and client errors must return JSON in format `{ "error": "<detailed message>" }`.
- **Zod Validation**: Validate incoming request body for POST/PUT via Zod middleware before hitting database logic.
- **Frontend API**: All client fetch calls must use `/api/...` relative paths, relying on Vite's dev server proxy to avoid CORS issues.
- **Code Style**: CamelCase for variables/functions, PascalCase for types/interfaces/components, UPPER_CASE for constants/enums.

## 6. Workflow Rules
1. **Show Plan First**: Always analyze requirements and present a concise execution plan before creating or editing code.
2. **Never Commit to Main**: Use feature branches or follow PR guidelines; do not push unverified code to main.
3. **Never Touch `.env`**: Never commit secrets or raw `.env` files. Maintain configuration in `.env.example`.
4. **Use `.env.example`**: Keep `.env.example` strictly synchronized whenever new environment variables are introduced.
5. **Clean Verification**: Ensure `npm run build` passes with zero type errors before submitting work.

### Lab 03 Additions
- Implement one plan step at a time; stop after each step and say how to verify it.
- Use `git add -A` (not `commit -am`) so new files are included.
- Empty query parameters mean "no filter", not "match nothing".

### Lab 04 Testing Rules
- Never change or delete tests to make them pass without asking. If a test looks wrong, stop and explain.
- Never hard-code values from test data in application code.
- Tests use `server/.env.test` (`test.db`), never the dev database.

### Lab 06 UI Rules
- Use only the tokens in `client/src/styles/tokens.css` for colours and spacing. No hex codes in components.
- Every input has a visible `<label>`. Buttons have text or `aria-label`.
- Every list page handles loading, error and empty states.
