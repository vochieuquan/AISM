# Product Requirements Document (PRD) v1: AISM QA Hub

## 1. Thông tin chung & Mục tiêu dự án
- **Tên sản phẩm:** AISM QA Hub (AI-Powered QA Orchestration Platform)
- **Tác giả:** Võ Chiếu Quân
- **Môn học:** AISD - Lab 02
- **Tầm nhìn sản phẩm (Vision):** Nền tảng điều phối kiểm thử tập trung kết hợp Agentic AI nhằm tự động hóa quy trình quản lý test cases, phân loại log lỗi (flaky test vs regression bug), và rút ngắn 70% thời gian điều tra lỗi trong chu trình CI/CD.
- **Mục tiêu phiên bản MVP (Lab 02 Milestone):**
  - Xây dựng kiến trúc full-stack monorepo tiêu chuẩn với Express + Prisma (SQLite) và React + TypeScript.
  - Hoàn thiện module cốt lõi quản lý thực thể `TestCase` (CRUD qua REST API `/api/testcases` và giao diện Web trực quan).
  - Thiết lập nền móng dữ liệu sẵn sàng cho các tính năng phân tích log và AI orchestration ở các milestone tiếp theo.

---

## 2. Đối tượng người dùng mục tiêu (User Personas)
1. **QA Lead / QA Manager (Persona: Sarah Le):**
   - *Nhiệm vụ:* Thiết kế test plan, quản lý thư viện test case, phân loại mức độ nghiêm trọng (Priority) và giám sát trạng thái kiểm thử trước mỗi đợt release.
   - *Nỗi đau:* Tốn nhiều thời gian theo dõi thủ công trạng thái test case, dữ liệu phân mảnh trên file Excel hoặc spreadsheet.
2. **Software Engineer / Automation Tester (Persona: Alex Nguyen):**
   - *Nhiệm vụ:* Tạo và cập nhật kịch bản kiểm thử, liên kết test cases với automation scripts, chạy kiểm thử hồi quy.
   - *Nỗi đau:* Tốn hàng giờ phân tích log khi test fail để phân biệt flaky test và code bug thật.
3. **Product Owner / Engineering Manager (Persona: Minh Tran):**
   - *Nhiệm vụ:* Đánh giá độ ổn định của hệ thống dựa trên pass rate và chất lượng test case để ra quyết định Go / No-Go.

---

## 3. Danh sách User Stories theo mô hình MoSCoW

### 3.1. Nhóm MUST HAVE (Bắt buộc trong phạm vi MVP Lab 02)

#### US-01: Quản trị thực thể cốt lõi Test Case (Core CRUD)
* **Là:** QA Engineer / QA Lead  
* **Tôi muốn:** Tạo mới, xem danh sách, xem chi tiết, cập nhật và xóa các Test Case trong hệ thống  
* **Để:** Lưu trữ và duy trì kho kịch bản kiểm thử một cách chuẩn hóa và có cấu trúc.
* **Tiêu chí nghiệm thu (Acceptance Criteria - Given / When / Then):**
  - **AC 1.1 - Tạo mới thành công (Happy Path):**
    - *Given:* Người dùng mở form tạo Test Case và nhập `title = "Verify OAuth Login with Google"`, `priority = "HIGH"`, `status = "ACTIVE"`.
    - *When:* Người dùng bấm nút "Lưu Test Case" (gửi POST `/api/testcases`).
    - *Then:* Hệ thống lưu thành công vào cơ sở dữ liệu SQLite, trả về mã trạng thái HTTP 201 kèm dữ liệu Test Case vừa tạo (có `id`, `createdAt`, `updatedAt`), và form được reset hoặc modal đóng lại.
  - **AC 1.2 - Validation lỗi khi thiếu dữ liệu (Error Path):**
    - *Given:* Người dùng để trống trường `title` hoặc nhập tiêu đề dài hơn 200 ký tự.
    - *When:* Người dùng gửi request tạo mới.
    - *Then:* Hệ thống từ chối lưu, trả về mã lỗi HTTP 400 kèm thông báo định dạng `{ "error": "Title is required and must not exceed 200 characters" }`, và giao diện hiển thị thông báo lỗi ngay dưới ô nhập liệu.
  - **AC 1.3 - Cập nhật và Xóa an toàn:**
    - *Given:* Một Test Case có ID hợp lệ đang hiển thị trên danh sách.
    - *When:* Người dùng bấm "Xóa" và xác nhận ở hộp thoại xác nhận.
    - *Then:* Hệ thống gửi DELETE `/api/testcases/:id`, xóa bản ghi khỏi CSDL, trả về HTTP 200/204 và tự động xóa dòng tương ứng trên giao diện mà không cần tải lại toàn trang.

#### US-02: Phân loại mức độ ưu tiên & Trạng thái Test Case
* **Là:** QA Manager  
* **Tôi muốn:** Gán và lọc test cases theo Priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) và Status (`DRAFT`, `ACTIVE`, `DEPRECATED`)  
* **Để:** Dễ dàng tìm kiếm và lên kế hoạch thực thi cho các test case quan trọng trong từng sprint.
* **Tiêu chí nghiệm thu (Acceptance Criteria):**
  - **AC 2.1 - Lọc theo trạng thái:**
    - *Given:* Kho test case đang có 10 bản ghi gồm các trạng thái khác nhau.
    - *When:* Người dùng chọn bộ lọc Status = "ACTIVE".
    - *Then:* Danh sách chỉ hiển thị các test case có status là ACTIVE, các test case khác bị ẩn đi.
  - **AC 2.2 - Gán giá trị hợp lệ:**
    - *Given:* API nhận request cập nhật priority thành một chuỗi không hợp lệ (ví dụ: `SUPER_HIGH`).
    - *When:* Zod schema thẩm định payload đầu vào.
    - *Then:* Server trả về mã lỗi HTTP 400, từ chối cập nhật và giữ nguyên giá trị cũ.

#### US-03: Xem chi tiết Test Case & Mô tả kịch bản kiểm thử
* **Là:** Automation Tester  
* **Tôi muốn:** Xem toàn bộ thông tin chi tiết của một Test Case cụ thể bao gồm mô tả, các bước thực hiện và ngày tạo  
* **Để:** Nắm rõ ngữ cảnh nghiệp vụ trước khi triển khai viết test script tự động hóa.
* **Tiêu chí nghiệm thu (Acceptance Criteria):**
  - **AC 3.1 - Lấy chi tiết thành công:**
    - *Given:* Test case có `id = 1` tồn tại trong hệ thống.
    - *When:* Client gửi GET `/api/testcases/1`.
    - *Then:* Server trả về HTTP 200 kèm đầy đủ các trường dữ liệu chi tiết của test case 1.
  - **AC 3.2 - Xử lý khi ID không tồn tại:**
    - *Given:* Test case có `id = 99999` không tồn tại trong hệ thống.
    - *When:* Client gửi GET `/api/testcases/99999`.
    - *Then:* Server trả về HTTP 404 với định dạng `{ "error": "TestCase not found" }`.

#### US-04: Đánh dấu Test Suite & Gom nhóm kiểm thử
* **Là:** QA Engineer  
* **Tôi muốn:** Nhập thông tin nhóm (Category / Suite / Tag) vào mô tả hoặc trường phân loại của Test Case  
* **Để:** Phân biệt giữa Smoke Test, Regression Test và Integration Test.
* **Tiêu chí nghiệm thu (Acceptance Criteria):**
  - **AC 4.1 - Lưu trữ thông tin suite:**
    - *Given:* Người dùng nhập mô tả có chứa thẻ phân loại `[SmokeTest] Kiểm tra trang Checkout`.
    - *When:* Gửi lưu Test Case.
    - *Then:* Test case được lưu đúng nội dung mô tả và hiển thị đầy đủ trong bảng quản trị.
  - **AC 4.2 - Tìm kiếm theo từ khóa Suite:**
    - *Given:* Danh sách có nhiều test case thuộc các suite khác nhau.
    - *When:* Người dùng nhập từ khóa "SmokeTest" vào ô tìm kiếm client-side.
    - *Then:* Danh sách tự động lọc ra các test case có chứa từ khóa đó trong tiêu đề hoặc mô tả.

#### US-05: Tổng hợp chỉ số Test Case (Metrics Overview)
* **Là:** QA Lead  
* **Tôi muốn:** Xem bảng thống kê nhanh tổng số test case, số lượng theo từng priority và status  
* **Để:** Nắm bắt tổng quan năng lực bao phủ kiểm thử hiện tại của hệ thống.
* **Tiêu chí nghiệm thu (Acceptance Criteria):**
  - **AC 5.1 - Cập nhật thống kê tức thời:**
    - *Given:* Hệ thống có 5 test case ACTIVE và 2 test case DRAFT.
    - *When:* Người dùng tải trang quản trị.
    - *Then:* Khu vực Metrics Cards hiển thị chính xác thẻ "Total: 7", "Active: 5", "Draft: 2".
  - **AC 5.2 - Đồng bộ số lượng khi thêm/xóa:**
    - *Given:* Người dùng vừa xóa thành công 1 test case.
    - *When:* Dữ liệu danh sách được cập nhật lại.
    - *Then:* Chỉ số tổng số test case giảm đi 1 ngay lập tức trên dashboard.

---

### 3.2. Nhóm SHOULD HAVE (Kế hoạch cho Milestone M1)
- **US-06:** AI Failure Classifier phân tích log tự động (nhận log CI/CD qua webhook và phân loại Flaky vs Bug).
- **US-07:** Tự động sinh bước tái hiện lỗi (Reproduction Steps) bằng mô hình ngôn ngữ lớn (LLM).
- **US-08:** Xuất báo cáo danh sách Test Case ra file CSV / Markdown.

### 3.3. Nhóm COULD HAVE (Kế hoạch cho Milestone M2)
- **US-09:** Hỗ trợ giao diện Dark Mode / Light Mode cho người dùng.
- **US-10:** Tích hợp Webhook thông báo kết quả kiểm thử về Slack / Discord.
- **US-11:** Gợi ý locator tự sửa chữa (Self-healing Selector suggestions) khi DOM thay đổi.

### 3.4. Nhóm WON'T HAVE (Không thực hiện trong giai đoạn này)
- Hệ thống thực thi test grid phân tán tự host (Distributed Selenium Grid Execution).
- Trợ lý ảo điều khiển bằng giọng nói (Voice-activated testing bot).
- Tích hợp 2 chiều đồng bộ song song với Jira Cloud Enterprise.

---

## 4. Phạm vi loại trừ (Out of Scope for Lab 02 MVP)
Để tập trung vào chất lượng code, kiến trúc monorepo và CRUD hoàn chỉnh cho entity chính theo chuẩn của Lab 02, các hạng mục sau **hoàn toàn nằm ngoài phạm vi**:
1. **Login / Authentication & Authorization:** Không làm hệ thống đăng nhập, JWT, OAuth, hay RBAC. Mọi request đều được coi là của QA User mặc định.
2. **Payments / Billing / Invoicing:** Không có cổng thanh toán hay gói đăng ký.
3. **Mobile Application (iOS / Android):** Chỉ hỗ trợ Web Responsive trên trình duyệt Desktop/Tablet hiện đại.
4. **Push Notification Service:** Không cài đặt FCM hoặc Apple APNS.

---

## 5. Câu hỏi mở (Open Questions & Trade-offs)
1. **Cơ chế lưu trữ log kiểm thử kích thước lớn:** Khi tích hợp AI Classifier ở M1, các log file có dung lượng lớn (10MB - 50MB) nên lưu trực tiếp vào Blob Storage (S3/Cloudflare R2) hay lưu đường dẫn kèm phân tích trích xuất trong SQLite?
2. **Tối ưu chi phí Token API LLM:** Cần xây dựng cơ chế chunking và rút gọn log (log pruning) như thế nào trước khi gửi tới API LLM để đảm bảo không bị vượt quá context window và tiết kiệm chi phí?
3. **Cơ chế Retry Flaky Test:** Số lần auto-retry tối ưu cho một test case nghi ngờ flaky là bao nhiêu (thường là 2-3 lần) để không kéo dài tổng thời gian CI/CD build?
