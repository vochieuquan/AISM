# Lab 01: From Prompt to Running App - Võ Chiếu Quân

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh Git:** `vochieuquan`
- **Kho lưu trữ:** [vochieuquan/AISM](https://github.com/vochieuquan/AISM)

---

## Cấu trúc bài làm trên nhánh `vochieuquan`

```
.
├── README.md                      # Giới thiệu bài làm nhánh vochieuquan
├── lab01-notes.md                 # Toàn văn báo cáo Parts A-C, Hallucination & Exit ticket
├── docs/
│   └── problem-statement.md       # Milestone M0: Problem Statement & Team Kick-off
├── team-board-vague/              # App sinh từ Vague Prompt (HTML5, Dark Mode, Drag&Drop)
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── README.md
├── team-board-structured/         # App sinh từ Structured Prompt (React + Vite + TypeScript)
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── types.ts
│   │   ├── storage.ts
│   │   └── App.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── vochieuquan_lab1/              # Thư mục gốc sao lưu đầy đủ của sinh viên
```

---

## Hướng dẫn chạy thử ứng dụng

### 1. Ứng dụng Vague Prompt (`team-board-vague`)
Mở trực tiếp file `team-board-vague/index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Firefox).

### 2. Ứng dụng Structured Prompt (`team-board-structured`)
```bash
cd team-board-structured
npm install
npm run dev
```
Truy cập địa chỉ hiển thị trên terminal (mặc định: `http://localhost:5173`).
