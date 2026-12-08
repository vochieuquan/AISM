# Lab 06 – Rapid UI with AI + MVP Checkpoint (M2)

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)

## 1. Part A – Explore 2 UI Options
- Đã tạo 2 phương án UI (Option A: Compact List vs Option B: Responsive Card Grid) và chấm điểm theo tiêu chí PRD tại `docs/ui/options.md`.
- Chọn **Option B (Card Grid)** vì hiển thị tốt trên 375 px và giữ nguyên luồng CRUD ít thao tác.

## 2. Part B – Integrate & Design System
- Tích hợp component `client/src/components/generated/TestCaseCardGrid.tsx` nối với API thật (`/api/testcases`), hỗ trợ đầy đủ 3 trạng thái: `loading`, `error`, `empty`.
- Tạo mini design system tại `client/src/styles/tokens.css` (màu primary `#0f766e`, accent `#f59e0b`, 3 cỡ chữ, spacing scale).
- Cập nhật `CLAUDE.md` thêm mục `UI rules`.

## 3. Part C – Responsive & Accessibility Checklist
- [x] Hoạt động tốt ở chiều rộng 375 px (iPhone SE), không thanh cuộn ngang.
- [x] Mọi nút và ô nhập tới được bằng `Tab`, thấy rõ viền focus.
- [x] Mọi `<input>` đều có `<label>` hiển thị rõ.
- [x] Độ tương phản chữ đạt ≥ 4.5:1 (Lighthouse Accessibility ≥ 90).
- [x] E2E test từ Lab 04 vẫn xanh.

## 4. MVP Checkpoint & Role Rotation
- **Kịch bản demo 3 phút:** Giới thiệu bài toán QA Hub → Tạo TestCase mới → Lọc theo Priority → Xóa TestCase → Hướng phát triển tiếp theo.
- **Role rotation (từ Session 6):**
  - Võ Chiếu Quân: Tech Lead (S1–S5) → **QA/Test Lead (S6–S10)**
  - Ngô Sỹ Gia: QA/Test Lead (S1–S5) → **Tech Lead (S6–S10)**

## 5. Exit Ticket
- **App generator làm tốt hơn coding agent:** Tạo ra 2 bố cục giao diện hoàn chỉnh, phối màu và khoảng cách đẹp mắt chỉ trong vài phút.
- **App generator làm kém hơn coding agent:** Không biết cấu trúc API, quy ước `CLAUDE.md` hay test của dự án; thường dùng mock data và hay bỏ qua trạng thái `loading`/`error`/`empty` cũng như `<label>` cho accessibility.
