# AISM QA Hub - AI-Powered QA Orchestration Platform
> **Môn học:** AISD - Lab 02: PRD v1, Context Engineering, Monorepo & Full-stack CRUD  
> **Sinh viên thực hiện:** Võ Chiếu Quân  
> **Mã nguồn:** Full-stack Monorepo (`client/` + `server/`) với npm workspaces.

---

## 1. Tổng quan dự án

**AISM QA Hub** là nền tảng quản lý và điều phối kiểm thử phần mềm thông minh, hỗ trợ đội ngũ QA/Dev quản lý tập trung các kịch bản kiểm thử (`TestCase`), chuẩn hóa dữ liệu đầu vào cho hệ thống AI Failure Classifier (ở các milestone tiếp theo).

### Công nghệ sử dụng (Tech Stack)
- **Monorepo Workspace:** `npm workspaces` quản lý song song frontend và backend.
- **Frontend (`client/`):** React 18, TypeScript, Vite.
- **Backend (`server/`):** Node.js, Express, TypeScript, `tsx` runtime.
- **Cơ sở dữ liệu & ORM:** SQLite (`dev.db`), Prisma ORM (`@prisma/client`).
- **Data Validation:** Zod runtime validation cho request body.
- **Giao diện:** Modern Responsive CSS thuần, hỗ trợ bộ lọc, badge trạng thái/ưu tiên, và modal tương tác mượt mà.

---

## 2. Yêu cầu môi trường (Prerequisites)

- **Node.js:** phiên bản `>= 18.0.0` (khuyến nghị v20 LTS hoặc v22).
- **npm:** phiên bản `>= 9.0.0`.
- Hệ điều hành: Windows, macOS, hoặc Linux.

---

## 3. Hướng dẫn cài đặt & Khởi chạy nhanh (Quickstart)

### Bước 1: Cài đặt dependencies toàn bộ monorepo
Tại thư mục gốc của dự án (`vochieuquan_lab2`):
```bash
npm install
```
Lệnh trên sẽ tự động cài đặt toàn bộ gói phụ thuộc cho cả `client` và `server`.

### Bước 2: Thiết lập biến môi trường
File `.env.example` đã được chuẩn bị sẵn ở thư mục gốc và thư mục `server/`. Kiểm tra file `server/.env`:
```env
PORT=3000
DATABASE_URL="file:./dev.db"
```

### Bước 3: Đồng bộ lược đồ CSDL SQLite qua Prisma
Khởi tạo cấu trúc bảng `TestCase` trong file SQLite local:
```bash
npm run db:push -w server
```
*(Tùy chọn) Để sinh lại Prisma client:*
```bash
npm run db:generate -w server
```

### Bước 4: Khởi chạy ứng dụng ở chế độ Development
Chạy đồng thời cả Backend (port 3000) và Frontend (port 5173):
```bash
npm run dev
```

---

## 4. Địa chỉ truy cập (Endpoints & URLs)

| Dịch vụ | Địa chỉ URL | Mô tả |
| :--- | :--- | :--- |
| **Frontend Web App** | `http://localhost:5173` | Giao diện quản trị Test Case trực quan |
| **Backend API Root** | `http://localhost:3000` | Máy chủ Express API |
| **Health Check API** | `http://localhost:3000/api/health` | Kiểm tra trạng thái máy chủ `{ status: "ok" }` |
| **TestCases REST API** | `http://localhost:3000/api/testcases` | Endpoint CRUD danh sách Test Case |

---

## 5. Tài liệu đặc tả API (`/api/testcases`)

Hệ thống tuân thủ nghiêm ngặt chuẩn RESTful:

| Phương thức | Đường dẫn API | Chức năng | Mã HTTP thành công | Mã lỗi thường gặp |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/testcases` | Lấy danh sách test cases (hỗ trợ query `priority`, `status`, `search`) | `200 OK` | `500` |
| `GET` | `/api/testcases/:id` | Lấy chi tiết 1 test case theo ID | `200 OK` | `400` (ID sai), `404` (Không tìm thấy) |
| `POST` | `/api/testcases` | Tạo mới test case (Zod validate `title`, `priority`, `status`) | `201 Created` | `400` (`{ "error": "..." }`) |
| `PUT` | `/api/testcases/:id` | Cập nhật thông tin test case theo ID | `200 OK` | `400` (Validation), `404` |
| `DELETE` | `/api/testcases/:id` | Xóa test case vĩnh viễn khỏi CSDL | `200 OK` | `400`, `404` |

---

## 6. Xử lý sự cố thường gặp (Troubleshooting)

### 1. Lỗi cổng đang bị chiếm dụng (`EADDRINUSE: port 3000` hoặc `5173`)
Nếu gặp lỗi `listen EADDRINUSE: address already in use :::3000`:
- **Trên Windows PowerShell:**
  ```powershell
  # Tìm tiến trình đang chiếm cổng 3000
  netstat -ano | findstr :3000
  # Tắt tiến trình (thay <PID> bằng mã tiến trình tìm được)
  taskkill /PID <PID> /F
  ```
- Hoặc đổi port khác trong `server/.env` (ví dụ `PORT=3001`), sau đó cập nhật target trong `client/vite.config.ts`.

### 2. Lỗi khóa CSDL SQLite (`database is locked`)
Do có tiến trình Prisma Studio hoặc server cũ chưa tắt hẳn:
- Khởi động lại terminal hoặc tắt các tiến trình Node đang chạy ngầm.

### 3. Build & Typecheck kiểm tra chất lượng mã nguồn
Chạy lệnh kiểm tra TypeScript và Build toàn bộ:
```bash
npm run lint
npm run build
```
Đảm bảo tất cả các workspaces đều biên dịch thành công 100% không có lỗi type.
