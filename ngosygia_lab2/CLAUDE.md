# CLAUDE.md - Developer & Agent Context for IssuePulse

## 1. Project Summary
IssuePulse is a lightweight issue and feature tracking platform designed specifically for student software engineering teams, eliminating message drift and status ambiguity on group chats. It provides full lifecycle management for tickets (bugs, features, tasks, improvements) with clear status, priority, and progress metrics. For complete specifications, user stories, and acceptance criteria, consult [docs/PRD.md](docs/PRD.md).

## 2. Tech Stack
- **Architecture**: Full-stack Monorepo using npm workspaces (`client`, `server`).
- **Frontend (`client/`)**: React 18, TypeScript, Vite.
- **Backend (`server/`)**: Node.js, Express, TypeScript, tsx runtime.
- **Database & ORM**: SQLite (`dev.db`), Prisma ORM (`@prisma/client`).
- **Validation**: Zod (runtime validation on both API payload and frontend form).
- **Communication**: REST API with JSON payload, Vite reverse proxy (`/api`).

## 3. Exact Commands
Execute all commands from the repository root:
- `npm install` : Install all dependencies across client, server, and root workspaces.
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
ngosygia_lab2/
├── docs/                     # Product requirements & documentation
│   └── PRD.md               # PRD v1 with User Stories and MoSCoW
├── client/                   # Frontend workspace
│   ├── src/
│   │   ├── api/             # API client helpers (ticket.api.ts)
│   │   ├── pages/           # Page components (TicketManager.tsx)
│   │   ├── App.tsx          # Main React application shell
│   │   └── main.tsx         # Application entry point
│   ├── index.html           # HTML template
│   ├── vite.config.ts       # Vite configuration with /api proxy
│   └── tsconfig.json        # Frontend TypeScript config
├── server/                   # Backend workspace
│   ├── prisma/
│   │   └── schema.prisma    # Prisma schema (SQLite & Ticket model)
│   ├── src/
│   │   ├── routes/          # Express route handlers (ticket.routes.ts)
│   │   ├── schemas/         # Zod validation schemas (ticket.schema.ts)
│   │   └── index.ts         # Express server entry point & middleware
│   └── tsconfig.json        # Backend TypeScript config
├── .env.example             # Example environment variables template
├── .gitignore               # Ignored files (node_modules, dev.db, .env)
├── CLAUDE.md                # Agent & developer context guidelines
├── package.json             # Root monorepo workspace configuration
├── README.md                # Getting started and setup guide
└── lab02-notes.md           # Notes, MoSCoW, verification and exit ticket
```

## 5. Coding Conventions
- **REST Endpoints**: Strictly adhere to RESTful conventions for Ticket entity:
  - `GET /api/tickets` -> 200 OK (List of all tickets, support filtering)
  - `GET /api/tickets/:id` -> 200 OK or 404 Not Found
  - `POST /api/tickets` -> 201 Created or 400 Bad Request
  - `PUT /api/tickets/:id` -> 200 OK or 400 Bad Request / 404 Not Found
  - `DELETE /api/tickets/:id` -> 200 OK (or 204 No Content) or 404 Not Found
- **Error Format**: All API validation and client errors must return JSON with format `{ "error": "<message>" }`.
- **Zod Validation**: Validate all incoming POST/PUT request bodies with Zod schema before database operations.
- **Frontend API**: All client fetch calls must use `/api/...` relative paths, proxied by Vite dev server to prevent CORS issues.
- **Naming Conventions**: camelCase for functions and variables, PascalCase for components and interfaces, UPPER_SNAKE_CASE for enums/constants.

## 6. Workflow Rules
1. **Show Plan First**: Always analyze requirements and present a concise execution plan before creating or editing code.
2. **Never Commit to Main**: Use feature branches or follow PR guidelines; do not push unverified code to main.
3. **Never Touch `.env`**: Never commit secrets or raw `.env` files. Maintain configuration in `.env.example`.
4. **Use `.env.example`**: Keep `.env.example` strictly synchronized whenever new environment variables are introduced.
5. **Clean Verification**: Ensure `npm run build` passes with zero type errors before submitting work.
