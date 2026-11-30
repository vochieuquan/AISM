# Lab 01: From Prompt to Running App - Ngô Sỹ Gia

- **Sinh viên:** Ngô Sỹ Gia
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh Git:** `ngosygia`
- **Kho lưu trữ:** [vochieuquan/AISM](https://github.com/vochieuquan/AISM)

---

## Cấu trúc bài làm trên nhánh `ngosygia`

```
.
├── README.md                      # Giới thiệu bài làm nhánh ngosygia
├── lab01-notes.md                 # Toàn văn báo cáo Parts A-C, Hallucination & Exit ticket (phong cách Ngô Sỹ Gia)
├── docs/
│   └── problem-statement.md       # Milestone M0: Problem Statement & Team Kick-off (Issue & Bug Tracker)
├── team-board-vague/              # App sinh từ Vague Prompt (Web Audio API Synthesizer, Badges, Search filter)
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── README.md
├── team-board-structured/         # App sinh từ Structured Prompt (React + Vite + TypeScript, Slate/Indigo Theme)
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
└── ngosygia_lab1/                 # Thư mục gốc sao lưu đầy đủ của sinh viên
```

---

## Hướng dẫn chạy thử ứng dụng

### 1. Ứng dụng Vague Prompt (`team-board-vague`)
Mở trực tiếp file `team-board-vague/index.html` bằng trình duyệt (trải nghiệm hiệu ứng âm thanh Web Audio native khi thao tác task).

### 2. Ứng dụng Structured Prompt (`team-board-structured`)
```bash
cd team-board-structured
npm install
npm run dev
```
Truy cập địa chỉ hiển thị trên terminal (mặc định: `http://localhost:5173`).
