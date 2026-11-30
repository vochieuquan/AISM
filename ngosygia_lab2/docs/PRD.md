# Product Requirements Document (PRD) v1: IssuePulse

**Dự án**: Student Team Issue & Feature Tracker (IssuePulse)  
**Tác giả**: Ngô Sỹ Gia (MSSV - Đồ án AISD M0/Lab 02)  
**Phiên bản**: v1.0  
**Ngày cập nhật**: 30/11/2026  
**Trạng thái**: Approved for Implementation  

---

## 1. Bối cảnh & Mục tiêu Sản phẩm (Context & Vision)

### 1.1. Bối cảnh (Context)
Trong các đồ án môn học chuyên ngành CNTT (Công nghệ phần mềm, Phát triển Web, Capstone Project), sinh viên thường làm việc theo nhóm 4–6 thành viên. Do thói quen, đa số nhóm sử dụng Zalo, Messenger hoặc Discord để thảo luận và giao việc. Thói quen này dẫn đến những vấn đề nhức nhối:
- **Trôi tin nhắn nghiêm trọng**: Báo lỗi và yêu cầu tính năng bị chìm ngập giữa hàng trăm tin nhắn chuyện phiếm.
- **Mất kiểm soát tiến độ (Status Drift)**: Trưởng nhóm không biết ai đang thực sự làm gì, ai đang bị kẹt (blocker) cho đến sát ngày demo với giảng viên.
- **Đứt gãy liên kết mã nguồn**: Commit code lên GitHub không gắn mã Ticket, không truy vết được nguyên nhân phát sinh lỗi.
- **Đánh giá thiếu công bằng**: Cuối kỳ không có dữ liệu minh bạch để chấm điểm phần trăm đóng góp cá nhân.

### 1.2. Tầm nhìn (Vision)
**IssuePulse** là nền tảng quản lý lỗi & tính năng tinh gọn, trực quan, được thiết kế tối ưu riêng cho các nhóm sinh viên làm đồ án công nghệ phần mềm. Mục tiêu là thay thế việc giao việc phân mảnh trên chat bằng một trung tâm quản lý Ticket rõ ràng, chuẩn hóa và minh bạch.

---

## 2. Đối tượng Người dùng (Target Personas)

1. **Trưởng nhóm sinh viên (Team Leader / Scrum Master)**:
   - Cần nhìn tổng quan tiến độ của cả nhóm trong Sprint.
   - Cần tạo và phân loại Ticket (Bug, Feature, Task, Improvement) nhanh chóng.
   - Tránh việc phải liên tục nhắn tin riêng hỏi "Xong chưa?".
2. **Lập trình viên thành viên (Student Developer)**:
   - Cần danh sách công việc rõ ràng, biết độ ưu tiên (Priority) nào cần giải quyết trước.
   - Cập nhật trạng thái (Open -> In Progress -> Resolved -> Closed) chỉ với 1 click.
3. **Người kiểm thử / QA sinh viên (Student QA / Peer Tester)**:
   - Cần tạo Bug report với mô tả đầy đủ các bước tái hiện, độ nghiêm trọng rõ ràng.
   - Cần xác nhận lại (re-verify) khi bug chuyển sang trạng thái Resolved.
4. **Giảng viên hướng dẫn / Mentor (Faculty Advisor)**:
   - Cần một nguồn dữ liệu trung thực để đối chiếu mức độ đóng góp và tiến độ thực tế của nhóm sinh viên.

---

## 3. Phạm vi Dự án (Project Scope)

### 3.1. In-Scope (Mục tiêu phiên bản hiện tại v1)
- Quản lý vòng đời thực thể cốt lõi **Ticket** (CRUD đầy đủ theo chuẩn REST API).
- Phân loại rõ ràng theo `Category` (BUG, FEATURE, TASK, IMPROVEMENT).
- Theo dõi trạng thái theo `Status` (OPEN, IN_PROGRESS, RESOLVED, CLOSED).
- Xếp hạng độ ưu tiên theo `Priority` (LOW, MEDIUM, HIGH, CRITICAL).
- Bộ lọc, tìm kiếm và thống kê trạng thái trực quan.
- Xác thực dữ liệu đầu vào nghiêm ngặt bằng Zod ở cả hai đầu Client/Server.

### 3.2. Out-of-Scope (Tuyệt đối không thực hiện trong v1)
1. **Authentication & Multi-tenant Authorization (Login/JWT)**: Không đưa hệ thống đăng nhập phức tạp vào v1 để tập trung tối đa vào luồng quản lý Ticket cốt lõi theo phạm vi Lab 02.
2. **Cổng thanh toán & Gói dịch vụ (Payment Gateway)**: Ứng dụng phi thương mại dành cho giáo dục.
3. **Hệ thống nhắn tin tức thời thời gian thực (Realtime Chat / WebSockets)**: Tránh biến sản phẩm thành một ứng dụng chat thứ hai gây phân tâm.
4. **Ứng dụng di động bản địa (Native Mobile App Android/iOS)**: Tập trung trải nghiệm hoàn hảo trên giao diện Web Desktop và Tablet.

---

## 4. User Stories cốt lõi - Mức MUST (US-01 đến US-05)

### US-01: Quản lý vòng đời Ticket (Core CRUD)
- **Mô tả**: Là một thành viên trong nhóm sinh viên, tôi muốn có thể Tạo mới, Xem danh sách, Xem chi tiết, Chỉnh sửa thông tin và Xóa Ticket, để nhóm ghi nhận đầy đủ mọi lỗi và tính năng phát sinh.
- **Tiêu chuẩn nghiệm thu (Acceptance Criteria)**:
  - **AC-01.1 (Tạo Ticket thành công)**:
    - *Given*: Người dùng đang ở màn hình IssuePulse và form tạo mới Ticket.
    - *When*: Người dùng nhập tiêu đề hợp lệ (ví dụ: "Fix API crash khi gửi payload rỗng"), chọn phân loại "BUG", độ ưu tiên "HIGH", và nhấn "Tạo Ticket".
    - *Then*: Hệ thống gửi yêu cầu `POST /api/tickets`, lưu vào SQLite, trả về mã HTTP `201 Created`, Ticket mới xuất hiện ngay đầu danh sách với huy hiệu màu sắc tương ứng.
  - **AC-01.2 (Xóa Ticket kèm xác nhận)**:
    - *Given*: Một Ticket có ID 3 tồn tại trong danh sách.
    - *When*: Người dùng bấm nút "Xóa" và đồng ý tại hộp thoại xác nhận.
    - *Then*: Hệ thống gửi `DELETE /api/tickets/3`, trả về HTTP `200 OK` (hoặc `204`), Ticket ID 3 lập tức biến mất khỏi giao diện và cơ sở dữ liệu.
  - **AC-01.3 (Xem chi tiết & Chỉnh sửa Ticket)**:
    - *Given*: Người dùng chọn Ticket cần sửa (ví dụ: đổi trạng thái từ "OPEN" sang "IN_PROGRESS").
    - *When*: Người dùng cập nhật thông tin và lưu qua `PUT /api/tickets/:id`.
    - *Then*: Dữ liệu cập nhật thành công, thời gian `updatedAt` được tự động làm mới, giao diện hiển thị trạng thái mới mà không cần F5 toàn trang.

### US-02: Bộ lọc và Tìm kiếm Ticket (Filter & Search)
- **Mô tả**: Là Trưởng nhóm, tôi muốn lọc Ticket theo Trạng thái (Status), Phân loại (Category), Độ ưu tiên (Priority) và tìm kiếm theo từ khóa trong Tiêu đề, để nhanh chóng nắm bắt các công việc khẩn cấp.
- **Tiêu chuẩn nghiệm thu (Acceptance Criteria)**:
  - **AC-02.1 (Lọc theo trạng thái và phân loại)**:
    - *Given*: Danh sách đang có 10 Ticket gồm nhiều loại và trạng thái khác nhau.
    - *When*: Người dùng chọn bộ lọc Category = "BUG" và Status = "OPEN".
    - *Then*: Bảng hiển thị danh sách chỉ chứa các Ticket thỏa mãn cả hai tiêu chí trên, số lượng đếm được cập nhật chính xác.
  - **AC-02.2 (Tìm kiếm theo từ khóa)**:
    - *Given*: Có Ticket mang tiêu đề "Thiết kế giao diện Đăng ký sinh viên".
    - *When*: Người dùng nhập từ khóa "Đăng ký" vào ô tìm kiếm.
    - *Then*: Bảng chỉ giữ lại các Ticket có chứa chuỗi "Đăng ký" (không phân biệt chữ hoa/thường).

### US-03: Cập nhật trạng thái Ticket nhanh (Quick Status Transition)
- **Mô tả**: Là Lập trình viên đang làm việc, tôi muốn có thể chuyển trạng thái Ticket trực tiếp từ bảng danh sách mà không cần mở form chỉnh sửa toàn bộ, giúp tiết kiệm thời gian cập nhật tiến độ.
- **Tiêu chuẩn nghiệm thu (Acceptance Criteria)**:
  - **AC-03.1 (Chuyển trạng thái trực tiếp)**:
    - *Given*: Ticket ID 5 đang ở trạng thái "OPEN".
    - *When*: Người dùng chọn trạng thái "IN_PROGRESS" từ dropdown ngay trên dòng của Ticket.
    - *Then*: Hệ thống gọi `PUT /api/tickets/5` với payload cập nhật status, badge hiển thị đổi sang màu xanh dương (In Progress) và thông báo thành công xuất hiện.
  - **AC-03.2 (Bảo toàn các trường dữ liệu khác)**:
    - *Given*: Ticket ID 5 có mô tả chi tiết và ngày tạo ban đầu.
    - *When*: Trạng thái được cập nhật nhanh.
    - *Then*: Tiêu đề, mô tả, phân loại và ngày tạo của Ticket giữ nguyên vẹn, chỉ có `status` và `updatedAt` thay đổi.

### US-04: Bảng điều khiển Thống kê Tiến độ (Summary Metrics Dashboard)
- **Mô tả**: Là Trưởng nhóm và Giảng viên, tôi muốn xem ngay các thẻ số liệu thống kê (Total Tickets, Open Issues, In Progress, Resolved Bugs), để đánh giá sức khỏe của đồ án trong nháy mắt.
- **Tiêu chuẩn nghiệm thu (Acceptance Criteria)**:
  - **AC-04.1 (Tính toán số liệu thời gian thực)**:
    - *Given*: Hệ thống đang quản lý 8 Tickets: 3 Open, 2 In Progress, 3 Resolved (trong đó có 4 Bug và 4 Feature).
    - *When*: Người dùng truy cập trang tổng quan.
    - *Then*: Thẻ thống kê hiển thị chính xác: Tổng số 8, Mở 3, Đang xử lý 2, Đã giải quyết 3; tỉ lệ hoàn thành hiển thị trực quan.
  - **AC-04.2 (Tự động cập nhật số liệu sau thao tác CRUD)**:
    - *Given*: Thẻ "Open" đang có giá trị là 3.
    - *When*: Người dùng tạo thêm 1 Ticket mới ở trạng thái "OPEN".
    - *Then*: Số lượng trên thẻ "Open" tăng lên 4 và tổng số tăng lên 9 ngay lập tức.

### US-05: Xác thực Dữ liệu Đầu vào Toàn diện (Input Validation & Error Handling)
- **Mô tả**: Là một người dùng, tôi muốn nhận được thông báo lỗi rõ ràng, chi tiết khi nhập thiếu hoặc sai định dạng dữ liệu, nhằm đảm bảo chất lượng thông tin trong kho lưu trữ đồ án.
- **Tiêu chuẩn nghiệm thu (Acceptance Criteria)**:
  - **AC-05.1 (Bắt lỗi tiêu đề rỗng hoặc quá dài)**:
    - *Given*: Người dùng đang mở form tạo Ticket.
    - *When*: Người dùng để trống ô Tiêu đề (hoặc chỉ nhập khoảng trắng) rồi bấm gửi.
    - *Then*: Client hiển thị cảnh báo lỗi màu đỏ ngay dưới ô nhập liệu "Tiêu đề không được để trống", ngăn chặn gửi request; nếu bypass gửi API trực tiếp thì Server trả về HTTP `400 Bad Request` kèm body `{ "error": "Tiêu đề bắt buộc từ 3 đến 100 ký tự" }`.
  - **AC-05.2 (Từ chối giá trị enum không hợp lệ)**:
    - *Given*: Một client bất hợp pháp gửi request `POST /api/tickets` với category = "RANDOM_STRING".
    - *When*: Server tiếp nhận request qua Zod middleware.
    - *Then*: Server lập tức từ chối với HTTP `400 Bad Request`, không ghi dữ liệu rác vào cơ sở dữ liệu SQLite.

---

## 5. Phân loại Tính năng theo Mô hình MoSCoW

| Phân loại | Mã Story / Tính năng | Mô tả chi tiết |
|---|---|---|
| **MUST HAVE** | **US-01** | Trọn bộ REST API & Giao diện CRUD Ticket (Entity cốt lõi). |
| **MUST HAVE** | **US-02** | Bộ lọc đa tiêu chí (Status, Category, Priority) và tìm kiếm từ khóa. |
| **MUST HAVE** | **US-03** | Cập nhật nhanh trạng thái Ticket trực tiếp trên danh sách. |
| **MUST HAVE** | **US-04** | Bảng widget số liệu thống kê tổng quan (Metrics cards). |
| **MUST HAVE** | **US-05** | Xác thực Zod schema chặt chẽ 2 đầu và chuẩn hóa mã lỗi HTTP. |
| **SHOULD HAVE** | US-06 | Gán người thực hiện (Assignee) theo tên sinh viên trong nhóm. |
| **SHOULD HAVE** | US-07 | Trường liên kết Commit Hash / Pull Request URL từ GitHub. |
| **SHOULD HAVE** | US-08 | Giao diện kéo thả Kanban Board theo 4 cột trạng thái. |
| **COULD HAVE** | US-09 | Trình xem trước định dạng Markdown trong phần mô tả Ticket. |
| **COULD HAVE** | US-10 | Xuất báo cáo danh sách công việc ra định dạng CSV/Markdown. |
| **COULD HAVE** | US-11 | Chuyển đổi giao diện sáng/tối (Dark/Light mode toggle). |
| **WON'T HAVE (v1)**| US-12 | AI tự động phân tích và gán nhãn Ticket (Auto-triage). |
| **WON'T HAVE (v1)**| US-13 | Đồng bộ thời gian thực đa người dùng qua WebSocket. |
| **WON'T HAVE (v1)**| US-14 | Ứng dụng di động iOS/Android. |

---

## 6. Thiết kế Kỹ thuật & Mô hình Dữ liệu (Technical Design)

### 6.1. Kiến trúc Hệ thống
- **Mô hình**: Full-Stack Monorepo sử dụng npm workspaces (`client/` và `server/`).
- **Giao diện người dùng (`client/`)**: React 18, TypeScript, Vite, CSS module / styled components hiện đại, tích hợp proxy `/api` qua Vite Dev Server.
- **Dịch vụ phía sau (`server/`)**: Node.js, Express, TypeScript, Zod validation, tsx runner.
- **Cơ sở dữ liệu**: SQLite chạy cục bộ (`dev.db`), quản lý bởi Prisma ORM.

### 6.2. Thực thể Dữ liệu: `Ticket`
| Trường dữ liệu | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `Int` | Primary Key, Auto-increment | Mã định danh duy nhất của Ticket. |
| `title` | `String` | Not Null, 3-100 ký tự | Tiêu đề tóm tắt lỗi hoặc tính năng. |
| `description` | `String` | Nullable | Mô tả chi tiết, bước tái hiện hoặc AC. |
| `category` | `String` | Enum: `BUG`, `FEATURE`, `TASK`, `IMPROVEMENT` | Phân loại loại hình công việc. |
| `status` | `String` | Enum: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` | Trạng thái xử lý hiện tại. |
| `priority` | `String` | Enum: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` | Mức độ khẩn cấp và độ ảnh hưởng. |
| `createdAt` | `DateTime` | Default `now()` | Thời điểm tạo Ticket. |
| `updatedAt` | `DateTime` | Auto-update `updatedAt` | Thời điểm cập nhật cuối cùng. |

---

## 7. Các câu hỏi mở (Open Questions)

1. **Khả năng mở rộng cơ sở dữ liệu**: SQLite rất gọn nhẹ và phù hợp tuyệt đối cho môi trường đồ án nội bộ cục bộ, nhưng khi đưa lên máy chủ Cloud (Render/Railway/Vercel) thì có cần chuyển sang PostgreSQL qua Prisma không?
2. **Cơ chế xác thực định danh**: Có nên bổ sung bảng `Member` đơn giản (chỉ gồm tên và vai trò) để gán làm Assignee mà không cần mật khẩu hay không?
3. **Lưu vết lịch sử thay đổi (Audit Trail)**: Có cần lưu lại lịch sử ai đã đổi trạng thái ticket lúc nào để phục vụ chấm điểm đồ án chi tiết hơn không?
