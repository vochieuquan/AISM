# Lab 01 & Lab 02: Full-Stack Specs & Scaffold - Ngô Sỹ Gia

- **Sinh viên:** Ngô Sỹ Gia
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh Git:** `ngosygia`
- **Kho lưu trữ:** [vochieuquan/AISM](https://github.com/vochieuquan/AISM)

---

## 1. Bài nộp Lab 02 (Milestone M1) - Thư mục [`ngosygia_lab2/`](./ngosygia_lab2)

- **Đề tài:** **Student Team Issue & Feature Tracker (IssuePulse)** - Quản lý lỗi và tính năng nhóm sinh viên.
- **Entity cốt lõi (US-01):** `Ticket` (`/api/tickets`).

### Cấu trúc Lab 02:
```
ngosygia_lab2/
├── docs/
│   └── PRD.md                     # PRD v1 với 5 Must stories, tiêu chí Given/When/Then, MoSCoW
├── CLAUDE.md                      # File ngữ cảnh chuẩn 6 mục cho Agent (< 150 dòng)
├── server/                        # Express + TypeScript + Prisma SQLite + Zod validation
│   ├── prisma/schema.prisma       # Model Ticket (id, title, description, category, status, timestamps)
│   ├── src/schemas/               # Zod validation schema
│   ├── src/routes/                # 5 REST endpoints (/api/tickets)
│   └── src/index.ts               # Express server entry point
├── client/                        # React 18 + Vite + TypeScript
│   ├── src/pages/TicketManager.tsx # Giao diện quản lý Ticket với Metric Cards, bộ lọc, CRUD
│   ├── src/api/ticket.api.ts      # Fetch API helpers
│   └── vite.config.ts             # Proxy /api tới http://localhost:3000
├── README.md                      # Hướng dẫn chi tiết chạy dự án
└── lab02-notes.md                 # Ghi chép phỏng vấn PM, test manual CRUD, Exit ticket
```

### Chạy thử Lab 02:
```bash
cd ngosygia_lab2
npm install
npm run db:push -w server
npm run db:seed -w server
npm run dev
```
Client: `http://localhost:5173` | Server API: `http://localhost:3000/api/tickets`

---

## 2. Bài nộp Lab 01 - Thư mục gốc & [`ngosygia_lab1/`](./ngosygia_lab1)
- `lab01-notes.md`: Báo cáo chi tiết Parts A-C, bắt lỗi Hallucination và Exit ticket.
- `team-board-vague/`: Ứng dụng Vague Prompt (Web Audio API Synthesizer, Badges, Search filter).
- `team-board-structured/`: Ứng dụng Structured Prompt chuẩn React + Vite + TS (đúng 5 file trong `src/`).
- `docs/problem-statement.md`: Milestone M0 Problem Statement.
