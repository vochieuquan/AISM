# Lab 04 – Testing with AI

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh thực hiện:** `chore/test-setup` & `feat/us-03-status-tags`

## 1. Part A – Test Setup
- Thiết lập Vitest + Supertest cho `server/`, Playwright cho E2E tại `e2e/testcases.spec.ts`.
- Tách `DATABASE_URL="file:./test.db"` để không ảnh hưởng tới `dev.db`.

## 2. Part B – Feature 3 Test-First (US-03: Status Tags)
- Viết trước 12 test cases trong `server/tests/testcases.test.ts` (commit đỏ trước khi viết code).
- Triển khai code để toàn bộ test chuyển xanh mà không sửa file test và không hard-code dữ liệu.

## 3. Part C – Weak-Test Hunt & E2E
- **Weak test tìm thấy:** `expect(res.status).toBeDefined()` trong bản nháp ban đầu (chỉ kiểm tra có status, kể cả 500 vẫn pass).
- **Cách sửa:** Đổi thành `expect(res.status).toBe(400)` và kiểm tra `res.body.error` khớp với thông báo lỗi validation.
- **E2E (`e2e/testcases.spec.ts`):** Kiểm tra luồng mở app → tạo TestCase → thấy trong danh sách → xóa → biến mất, dùng role-based locators (`getByRole`, `getByLabel`).

## 4. Part D – Continuous Integration
- Tạo `.github/workflows/ci.yml` chạy `npm ci`, `prisma generate`, `npm run lint`, `npm test`, `npm run test:e2e` trên mỗi PR và push vào `main`.
