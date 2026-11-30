# AISM - AI-assisted Software Development / Management

Kho lưu trữ bài tập và đồ án môn học AI-Assisted Software Development (AISD).

## Danh sách thành viên & Nhánh cá nhân

| Thành viên | MSSV / Vai trò | Nhánh GitHub (Branch) | Lab 01 | Lab 02 (M1 Scaffold) |
| :--- | :--- | :--- | :--- | :--- |
| **Võ Chiếu Quân** | Product / Tech Lead | [`vochieuquan`](https://github.com/vochieuquan/AISM/tree/vochieuquan) | [`vochieuquan_lab1/`](./vochieuquan_lab1) | [`vochieuquan_lab2/`](./vochieuquan_lab2) |
| **Ngô Sỹ Gia** | QA / Reviewer | [`ngosygia`](https://github.com/vochieuquan/AISM/tree/ngosygia) | [`ngosygia_lab1/`](./ngosygia_lab1) | [`ngosygia_lab2/`](./ngosygia_lab2) |

---

## Chi tiết Lab 02 – Context Is Everything: Specs & Agent Context (Milestone M1)

Mỗi sinh viên xây dựng độc lập một hệ thống Full-Stack Monorepo (npm workspaces) hoàn chỉnh bao gồm:
- **`docs/PRD.md`**: Bản đặc tả sản phẩm v1 với 5 User Stories mức **Must** có tiêu chí nghiệm thu dạng **Given / When / Then** kiểm thử được rõ ràng, bảng phân loại MoSCoW và Out-of-scope.
- **`CLAUDE.md`**: File ngữ cảnh chuẩn hóa 6 mục cho Agent (dưới 150 dòng) định nghĩa commands, coding conventions và quy tắc workflow.
- **`server/`**: Express + TypeScript + Zod validation + Prisma ORM (SQLite). Cung cấp đầy đủ 5 RESTful endpoints CRUD chuẩn:
  * `GET /api/<entities>` (Danh sách)
  * `GET /api/<entities>/:id` (Chi tiết)
  * `POST /api/<entities>` (Tạo mới, validate zod, 400 error format `{ "error": "..." }`)
  * `PUT /api/<entities>/:id` (Cập nhật, validate zod)
  * `DELETE /api/<entities>/:id` (Xóa)
- **`client/`**: React 18 + Vite + TypeScript. Giao diện trực quan cho phép thêm, sửa, xóa, tìm kiếm/lọc entity và thông báo lỗi validation inline. Cấu hình Vite proxy `/api` tới backend.
- **`README.md`**: Hướng dẫn quickstart từng bước cho đồng đội mới clone repo về chạy được ngay.
- **`lab02-notes.md`**: Biên bản phỏng vấn PM ở Part A, bảng MoSCoW, kết quả kiểm thử thủ công 5 thao tác CRUD, và Exit Ticket.

### Đề tài & Entity chính:
- **Võ Chiếu Quân (`vochieuquan_lab2`)**:
  - Đề tài: *AI-Powered QA Orchestration Platform (AISM QA Hub)*
  - Entity chính: `TestCase` (Endpoint: `/api/testcases`)
- **Ngô Sỹ Gia (`ngosygia_lab2`)**:
  - Đề tài: *Student Team Issue & Feature Tracker (IssuePulse)*
  - Entity chính: `Ticket` (Endpoint: `/api/tickets`)

---

## Hướng dẫn chuyển đổi nhánh (Checkout Branch)

```bash
# Chuyển sang nhánh của Võ Chiếu Quân
git checkout vochieuquan

# Chuyển sang nhánh của Ngô Sỹ Gia
git checkout ngosygia

# Quay về nhánh main tổng quan
git checkout main
```
