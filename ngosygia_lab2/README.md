# IssuePulse - Student Team Issue & Feature Tracker

> **Bài nộp Lab 02 - Kiến trúc & Thiết kế Phần mềm (AISD)**  
> **Sinh viên thực hiện**: Ngô Sỹ Gia  
> **Repository monorepo**: React + Vite + TypeScript (client), Node.js + Express + TypeScript + Prisma + SQLite (server)

---

## 1. Giới thiệu Dự án

**IssuePulse** là giải pháp quản lý lỗi (Bug) và tính năng (Feature) tinh gọn dành riêng cho các nhóm sinh viên làm đồ án công nghệ phần mềm. Hệ thống giải quyết triệt để vấn đề trôi thông tin, thất lạc nhiệm vụ và mập mờ tiến độ thường gặp khi giao việc qua Zalo/Messenger/Discord.

Xem tài liệu đặc tả sản phẩm chi tiết tại: [docs/PRD.md](docs/PRD.md).

---

## 2. Yêu cầu Môi trường (Prerequisites)

- **Node.js**: Phiên bản 18.x trở lên (khuyên dùng Node LTS 20.x).
- **npm**: Phiên bản 9.x hoặc 10.x trở lên.
- Hệ điều hành: Windows, macOS hoặc Linux.

---

## 3. Hướng dẫn Cài đặt & Khởi chạy Nhanh

### Bước 1: Cài đặt toàn bộ dependencies
Chạy lệnh sau tại thư mục gốc của dự án (`ngosygia_lab2/`):
```bash
npm install
```
Hệ thống sử dụng **npm workspaces**, tự động cài đặt gói phụ thuộc cho cả `client` và `server`.

### Bước 2: Thiết lập Biến môi trường
Dự án đã chuẩn bị sẵn file mẫu `.env.example`. Hãy tạo file `.env` cho server:
```bash
# Trên Windows PowerShell:
Copy-Item .env.example server/.env

# Hoặc trên Linux/macOS:
cp .env.example server/.env
```
Nội dung file `server/.env`:
```env
PORT=3000
DATABASE_URL="file:./dev.db"
```

### Bước 3: Đồng bộ Cơ sở dữ liệu SQLite
Khởi tạo và đồng bộ bảng `Ticket` vào SQLite database (`dev.db`):
```bash
npm run db:push -w server
```
Nếu cần tái sinh Prisma Client:
```bash
npm run db:generate -w server
```

### Bước 4: Khởi chạy ứng dụng
Chạy cả Backend và Frontend song song bằng một lệnh duy nhất:
```bash
npm run dev
```

Hoặc có thể chạy riêng từng thành phần trong hai terminal khác nhau:
- **Chỉ Backend Server**: `npm run dev -w server` (hoặc `npm run dev:server`)
- **Chỉ Frontend Client**: `npm run dev -w client` (hoặc `npm run dev:client`)

---

## 4. Địa chỉ Truy cập & API Endpoints

- **Giao diện Web (Client)**: [http://localhost:5173](http://localhost:5173)
- **Máy chủ Backend**: [http://localhost:3000](http://localhost:3000)
- **Kiểm tra sức khỏe Server**: [http://localhost:3000/api/health](http://localhost:3000/api/health)
- **Tài nguyên Ticket REST API**:
  - `GET /api/tickets`: Lấy toàn bộ danh sách Ticket (hỗ trợ query `?status=...&category=...&priority=...&search=...`).
  - `GET /api/tickets/:id`: Lấy thông tin chi tiết của 1 Ticket.
  - `POST /api/tickets`: Tạo mới Ticket (Validate qua Zod Schema).
  - `PUT /api/tickets/:id`: Cập nhật thông tin Ticket.
  - `DELETE /api/tickets/:id`: Xóa Ticket vĩnh viễn.

---

## 5. Xử lý Sự cố Thường gặp (Troubleshooting)

### 1. Lỗi cổng đang bị chiếm dụng (`EADDRINUSE: address already in use :::3000`)
Nếu cổng 3000 hoặc 5173 bị tiến trình khác chiếm:
- **Trên Windows PowerShell**:
  ```powershell
  # Tìm PID chiếm cổng 3000:
  netstat -ano | findstr :3000
  # Tắt tiến trình (ví dụ PID là 1234):
  Stop-Process -Id 1234 -Force
  ```
- **Trên macOS / Linux**:
  ```bash
  kill -9 $(lsof -t -i:3000)
  ```

### 2. Lỗi Prisma Client (`Cannot find module '@prisma/client'`)
Chạy lệnh generate client:
```bash
npm run db:generate -w server
```

### 3. Kiểm tra TypeScript và Build Production
Để đảm bảo toàn bộ mã nguồn đạt chuẩn không có lỗi kiểu:
```bash
npm run lint
npm run build
```

---

## 6. Cấu trúc Thư mục Dự án

```
ngosygia_lab2/
├── docs/
│   └── PRD.md                 # Tài liệu PRD v1 với US-01 -> US-05 & MoSCoW
├── client/
│   ├── src/
│   │   ├── api/ticket.api.ts  # Fetch API client tương tác với REST backend
│   │   ├── pages/             # Giao diện quản lý TicketManager.tsx
│   │   ├── App.css            # Giao diện hiện đại, responsive
│   │   ├── App.tsx            # Root component
│   │   └── main.tsx           # Entry point Vite
│   ├── index.html             # HTML Template
│   ├── vite.config.ts         # Proxy /api sang localhost:3000
│   └── tsconfig.json          # Cấu hình TypeScript Frontend
├── server/
│   ├── prisma/
│   │   ├── schema.prisma      # Khai báo model Ticket với SQLite
│   │   └── dev.db             # File cơ sở dữ liệu SQLite cục bộ
│   ├── src/
│   │   ├── routes/            # REST API Router ticket.routes.ts
│   │   ├── schemas/           # Zod Validation ticket.schema.ts
│   │   ├── prisma.ts          # Khởi tạo PrismaClient
│   │   └── index.ts           # Cấu hình Express server & middlewares
│   └── tsconfig.json          # Cấu hình TypeScript Backend
├── .env.example               # Mẫu biến môi trường an toàn
├── .gitignore                 # Chặn commit .env, node_modules, file *.db
├── CLAUDE.md                  # Hướng dẫn ngữ cảnh cho AI Agent (<150 dòng)
├── lab02-notes.md             # Ghi chép phỏng vấn PM, bảng MoSCoW, test log
├── package.json               # Cấu hình root workspace
└── README.md                  # Hướng dẫn sử dụng cho đồng đội
```
