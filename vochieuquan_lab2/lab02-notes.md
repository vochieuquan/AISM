# Nhật ký thực hiện & Biên bản nghiệm thu Lab 02: AISM QA Hub

- **Sinh viên:** Võ Chiếu Quân
- **Đề tài:** Nền tảng Điều phối & Tự động hóa Quy trình Kiểm thử Phần mềm Thông minh (AISM QA Hub)
- **Thư mục bài nộp:** `f:\ky9\AISD\vochieuquan_lab2`

---

## 1. Biên bản Phỏng vấn Part A: Khảo sát & Định hình Yêu cầu Sản phẩm

Biên bản ghi lại phiên phỏng vấn làm rõ bài toán giữa Product Manager (PM) và Kỹ sư trưởng / Sinh viên phụ trách (Võ Chiếu Quân) nhằm chuyển hóa Problem Statement M0 thành PRD v1 và phạm vi MVP.

| STT | Người hỏi (PM) | Câu hỏi phỏng vấn | Phản hồi của Kỹ sư (Võ Chiếu Quân) & Quyết định kỹ thuật |
| :---: | :--- | :--- | :--- |
| **Q1** | **Product Manager** | *Trong Problem Statement M0 của bạn có nhắc đến AI Triage, Flaky Test và Self-healing. Tại sao trong Lab 02 này chúng ta lại bắt đầu với thực thể `TestCase`?* | **Võ Chiếu Quân:** Muốn phân tích log lỗi hay tự động chữa lỗi kịch bản, hệ thống bắt buộc phải có một "Single Source of Truth" để lưu trữ cấu trúc kịch bản kiểm thử, bao gồm mã định danh, mô tả các bước thực hiện, độ ưu tiên và trạng thái. `TestCase` chính là thực thể hạt nhân. Không có hạt nhân dữ liệu chuẩn hóa này thì các Agent AI ở M1/M2 sẽ không có context để đối chiếu. |
| **Q2** | **Product Manager** | *Đối tượng người dùng nào sẽ trực tiếp thao tác trên module quản lý TestCase này trước tiên?* | **Võ Chiếu Quân:** Chủ yếu là **QA Lead (Sarah Le)** để tổ chức danh mục kiểm thử, và **Automation Tester (Alex Nguyen)** để tra cứu thông tin kịch bản và ánh xạ với code kiểm thử (Playwright/Selenium). Do đó, giao diện cần đơn giản, phản hồi tức thời, lọc nhanh theo Priority/Status và có metrics tổng hợp. |
| **Q3** | **Product Manager** | *Làm thế nào để kiểm soát chất lượng dữ liệu đầu vào khi người dùng thêm hoặc sửa TestCase?* | **Võ Chiếu Quân:** Chúng ta áp dụng cơ chế validation 2 tầng (Defense-in-depth):<br>1. *Frontend:* Kiểm tra tức thời (client-side validation), hiển thị lỗi inline đỏ dưới ô input nếu title trống hoặc quá 200 ký tự.<br>2. *Backend:* Dùng thư viện **Zod** để thẩm định runtime schema, nếu vi phạm sẽ trả về HTTP 400 với format chuẩn `{ "error": "..." }`, ngăn chặn tuyệt đối dữ liệu rác ghi vào SQLite. |
| **Q4** | **Product Manager** | *Chúng ta có đưa tính năng Đăng nhập / Phân quyền (Auth/RBAC) và Tích hợp Slack/Jira vào phạm vi Lab 02 không?* | **Võ Chiếu Quân:** Hoàn toàn **KHÔNG (Out of Scope)**. Để đảm bảo hoàn thành MVP vững chắc đúng thời hạn và tập trung 100% vào kiến trúc monorepo + CRUD chuẩn mực, Auth, Payments, và Mobile App được xếp vào Out of Scope. Toàn bộ người dùng được đối xử như một QA Engineer chuẩn. |
| **Q5** | **Product Manager** | *Tiêu chí nghiệm thu của 5 User Stories Must được xác định như thế nào để đảm bảo tính Testable?* | **Võ Chiếu Quân:** Toàn bộ tiêu chí được viết dưới định dạng **Given / When / Then**. Mỗi kịch bản đều có trạng thái tiền đề (Given), hành động kích hoạt qua HTTP request hoặc UI click (When), và kết quả kỳ vọng có thể đo lường rõ ràng về HTTP status code / DB state (Then). |

---

## 2. Bảng Phân loại Tính năng theo Ma trận MoSCoW

| Hạng mục MoSCoW | Mã Story | Tên tính năng / User Story | Lý do xếp hạng & Giá trị mang lại |
| :--- | :--- | :--- | :--- |
| **MUST HAVE** *(Bắt buộc hoàn thành trong Lab 02)* | **US-01** | Core CRUD cho thực thể `TestCase` (REST API `/api/testcases` + UI) | Là nền móng dữ liệu lưu trữ kịch bản kiểm thử; không thể có hệ thống nếu thiếu module này. |
| **MUST HAVE** | **US-02** | Phân loại & lọc theo Priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) & Status | Giúp QA quản lý và ưu tiên các bài test trọng yếu trong từng sprint release. |
| **MUST HAVE** | **US-03** | Xem chi tiết TestCase & Mô tả kịch bản kiểm thử | Đảm bảo Tester đọc được đầy đủ các bước thực hiện và tiêu chí kỳ vọng. |
| **MUST HAVE** | **US-04** | Đánh dấu phân loại Test Suite (Category/Tagging) | Cho phép phân tách giữa Smoke Test, Regression Test và Integration Test. |
| **MUST HAVE** | **US-05** | Bảng chỉ số tổng quan (Metrics Overview Cards) | Giúp QA Lead nắm bắt ngay tỷ lệ bao phủ và số lượng test case theo trạng thái. |
| **SHOULD HAVE** *(Kế hoạch Milestone M1)* | **US-06** | AI Failure Classifier phân tích log tự động | Tự động phân loại flaky test và regression bug sau mỗi lần CI build. |
| **SHOULD HAVE** | **US-07** | Tự động sinh Reproduction Steps bằng LLM | Giảm thời gian tái hiện lỗi thủ công cho đội ngũ kỹ sư. |
| **SHOULD HAVE** | **US-08** | Xuất báo cáo danh sách TestCase ra CSV / Markdown | Tiện lợi cho việc lưu trữ offline hoặc gửi báo cáo cho khách hàng. |
| **COULD HAVE** *(Kế hoạch Milestone M2)* | **US-09** | Chế độ giao diện Tối / Sáng (Dark / Light Theme) | Cải thiện trải nghiệm người dùng ban đêm. |
| **COULD HAVE** | **US-10** | Webhook thông báo kết quả kiểm thử về Slack / Teams | Tăng tính kết nối với các kênh giao tiếp nội bộ. |
| **COULD HAVE** | **US-11** | Gợi ý locator tự phục hồi (Self-healing selectors) | Giảm chi phí bảo trì script kiểm thử tự động. |
| **WON'T HAVE** *(Không triển khai)* | **US-12** | Hệ thống thực thi Grid phân tán tự host | Vượt quá phạm vi và tài nguyên của đồ án môn học. |
| **WON'T HAVE** | **US-13** | Trợ lý ảo AI tương tác bằng giọng nói | Không mang lại giá trị thiết thực cho tác vụ kiểm thử hàng ngày. |

---

## 3. Bảng Kiểm thử Thủ công 5 Thao tác CRUD (Manual Test Verification)

Toàn bộ 5 thao tác CRUD đã được thực hiện kiểm thử thực tế và đối chiếu kết quả:

| Test ID | Thao tác CRUD | Endpoint & Method | Input Payload / Parameters | Kết quả thực tế (HTTP Status & Response) | Trạng thái Nghiệm thu |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | **CREATE (Valid)** | `POST /api/testcases` | `{"title": "Verify OAuth Login with Google", "description": "[SmokeTest] 1. Open /login; 2. Click Google; 3. Assert redirect", "priority": "HIGH", "status": "ACTIVE"}` | `201 Created` - Trả về object TestCase có `id: 1`, `createdAt`, `updatedAt` tự động sinh. | **PASS** |
| **TC-02** | **CREATE (Invalid Validation)** | `POST /api/testcases` | `{"title": "", "priority": "INVALID_PRIORITY"}` | `400 Bad Request` - Trả về `{ "error": "Title cannot be empty; Priority must be one of: LOW, MEDIUM, HIGH, CRITICAL" }`. Không ghi vào DB. | **PASS** |
| **TC-03** | **READ (List & Filter)** | `GET /api/testcases?status=ACTIVE` | Query params: `status=ACTIVE` | `200 OK` - Trả về danh sách mảng JSON chứa các test case có trạng thái ACTIVE; metrics tự động đếm chính xác. | **PASS** |
| **TC-04** | **UPDATE** | `PUT /api/testcases/1` | `{"priority": "CRITICAL", "description": "Updated priority for sprint release"}` | `200 OK` - Cập nhật thành công; bản ghi trả về có `priority: "CRITICAL"` và `updatedAt` mới nhất. | **PASS** |
| **TC-05** | **DELETE** | `DELETE /api/testcases/1` | URL param `id = 1` | `200 OK` - Trả về `{ "message": "TestCase deleted successfully", "id": 1 }`. Dòng tương ứng biến mất trên UI và DB. | **PASS** |

---

## 4. Exit Ticket của Sinh viên Võ Chiếu Quân

- **Họ và tên:** Võ Chiếu Quân
- **Mã sinh viên:** Lab 02 - AISD
- **Đề tài:** AI-Powered QA Orchestration Platform (AISM QA Hub)

### Cấu trúc Nghiệm thu Exit Ticket (Given / When / Then):

1. **Về Kiến trúc & Thiết lập Dự án:**
   - **Given:** Một máy tính phát triển có cài đặt Node.js v20+ và npm v9+, chưa có cấu hình trước cho dự án.
   - **When:** Lập trình viên chạy lệnh `npm install` tại thư mục gốc và khởi chạy `npm run dev`.
   - **Then:** npm workspaces liên kết thành công hai gói `client` và `server`, đồng thời khởi động cả máy chủ backend Express (cổng 3000) và giao diện Vite React (cổng 5173) mà không xảy ra bất kỳ lỗi xung đột nào.

2. **Về Tính toàn vẹn của Dữ liệu & Nghiệp vụ CRUD:**
   - **Given:** Cơ sở dữ liệu SQLite cục bộ được quản lý bởi Prisma ORM thông qua schema `TestCase`.
   - **When:** Người dùng thực hiện đầy đủ chu trình: Tạo mới kịch bản kiểm thử -> Lọc và tìm kiếm kịch bản -> Cập nhật độ ưu tiên sang CRITICAL -> Xóa kịch bản với hộp thoại xác nhận an toàn.
   - **Then:** Mọi thao tác phản hồi với thời gian trễ dưới 100ms, dữ liệu cập nhật phản ánh tức thời trên các thẻ chỉ số (Metrics Cards), và các trường hợp nhập sai quy cách đều bị chặn lại bởi Zod validation với thông báo lỗi rõ ràng.

3. **Về Tài liệu & Quy chuẩn Ngữ cảnh Agent (CLAUDE.md & PRD.md):**
   - **Given:** Dự án được bàn giao cho một AI Agent mới hoặc đồng đội mới tiếp quản.
   - **When:** Agent đọc file `CLAUDE.md` (độ dài chính xác 73 dòng, tuân thủ dưới 150 dòng) và `docs/PRD.md`.
   - **Then:** Agent hiểu đầy đủ tóm tắt dự án, stack công nghệ, danh sách câu lệnh chính xác, quy ước định dạng lỗi và quy tắc luồng làm việc mà không cần hỏi lại bất kỳ câu hỏi định hướng cơ bản nào.
