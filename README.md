# Lab 01 & Lab 02: Full-Stack Specs & Scaffold - Võ Chiếu Quân

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh Git:** `vochieuquan`
- **Kho lưu trữ:** [vochieuquan/AISM](https://github.com/vochieuquan/AISM)

---

## 1. Bài nộp Lab 02 (Milestone M1) - Thư mục [`vochieuquan_lab2/`](./vochieuquan_lab2)

- **Đề tài:** **AI-Powered QA Orchestration Platform (AISM QA Hub)** - Nền tảng điều phối kiểm thử tập trung tích hợp AI.
- **Entity cốt lõi (US-01):** `TestCase` (`/api/testcases`).

### Cấu trúc Lab 02:
```
vochieuquan_lab2/
├── docs/
│   └── PRD.md                     # PRD v1 với 5 Must stories, tiêu chí Given/When/Then, MoSCoW
├── CLAUDE.md                      # File ngữ cảnh chuẩn 6 mục cho Agent (< 150 dòng)
├── server/                        # Express + TypeScript + Prisma SQLite + Zod validation
│   ├── prisma/schema.prisma       # Model TestCase (id, title, description, priority, status, timestamps)
│   ├── src/schemas/               # Zod validation schema (testcase.schema.ts)
│   ├── src/routes/                # 5 REST endpoints (/api/testcases)
│   └── src/index.ts               # Express server entry point
├── client/                        # React 18 + Vite + TypeScript
│   ├── src/pages/TestCaseManager.tsx # Giao diện quản lý TestCase với Metrics Cards, bộ lọc, CRUD
│   ├── src/api/testcase.api.ts    # Fetch API helpers
│   └── vite.config.ts             # Proxy /api tới http://localhost:3000
├── README.md                      # Hướng dẫn chi tiết chạy dự án
└── lab02-notes.md                 # Ghi chép phỏng vấn PM, test manual CRUD, Exit ticket
```

### Chạy thử Lab 02:
```bash
cd vochieuquan_lab2
npm install
npm run db:push -w server
npm run db:seed -w server
npm run dev
```
Client: `http://localhost:5173` | Server API: `http://localhost:3000/api/testcases`

---

## 2. Bài nộp Lab 01 - Thư mục gốc & [`vochieuquan_lab1/`](./vochieuquan_lab1)
- `lab01-notes.md`: Báo cáo chi tiết Parts A-C, bắt lỗi Hallucination và Exit ticket.
- `team-board-vague/`: Ứng dụng Vague Prompt (HTML5, Dark Mode, Drag & Drop, Priority selector).
- `team-board-structured/`: Ứng dụng Structured Prompt chuẩn React + Vite + TS (đúng 5 file trong `src/`).
- `docs/problem-statement.md`: Milestone M0 Problem Statement.
