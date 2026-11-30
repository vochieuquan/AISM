# Ghi Chép Quá Trình Thực Hiện Lab 02 (Lab Notes)

**Sinh viên**: Ngô Sỹ Gia  
**Môn học**: Kiến trúc & Thiết kế Phần mềm (AISD)  
**Đề tài**: Student Team Issue & Feature Tracker (IssuePulse)  
**Ngày thực hiện**: 30/11/2026  

---

## 1. Biên Bản Phỏng Vấn Xác Định Yêu Cầu Sản Phẩm (Part A - PM Interview)

Trong phiên làm việc định hình sản phẩm, sinh viên Ngô Sỹ Gia đóng vai trò Product Owner & Lead Developer làm việc cùng Product Manager (PM) để làm rõ bài toán và phạm vi phiên bản v1.

### Q1 (PM): Tại sao sinh viên làm đồ án lại không dùng luôn Jira, Trello hay GitHub Projects mà cần một công cụ như IssuePulse?
> **Ngô Sỹ Gia trả lời**:  
> "Jira quá cồng kềnh với sinh viên đại học — cần quá nhiều cấu hình về permission, workflow phức tạp, custom field khiến sinh viên nản lòng và bỏ xó sau 2 tuần. Trello thì quá tự do, không có quy ước chặt chẽ về category (Bug vs Feature), không ràng buộc validation hay độ ưu tiên kỹ thuật. Còn GitHub Projects thì chỉ dân chuyên Git mới quen dùng, trong khi nhóm sinh viên thường có cả bạn làm UI/UX design, viết tài liệu hoặc làm tester không quen giao diện Git.  
> **IssuePulse** ra đời để đạt đúng điểm cân bằng: cực kỳ tinh gọn, không cần đăng nhập lằng nhằng, mở web lên là thấy ngay toàn bộ Ticket của nhóm với đầy đủ phân loại, màu sắc trực quan và thống kê sprint tức thì."

### Q2 (PM): Thực thể dữ liệu trung tâm nhất của hệ thống là gì và những thuộc tính nào là bắt buộc?
> **Ngô Sỹ Gia trả lời**:  
> "Thực thể cốt lõi nhất là **Ticket** (`/api/tickets`). Mỗi ticket đại diện cho một đầu việc, một con bug hoặc một tính năng cần triển khai.  
> Các thuộc tính cốt lõi bao gồm:
> - `id`: Khóa chính định danh duy nhất (Int autoincrement).
> - `title`: Bắt buộc từ 3 đến 100 ký tự (tránh việc sinh viên đặt tên cụt lủn như 'fix', 'bug').
> - `description`: Mô tả chi tiết hoặc các bước tái hiện (reproduce steps).
> - `category`: Bắt buộc thuộc 4 loại chuẩn: `BUG`, `FEATURE`, `TASK`, `IMPROVEMENT`.
> - `status`: Trạng thái xử lý: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`.
> - `priority`: Độ khẩn cấp: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.
> - `assignee`: Tên thành viên chịu trách nhiệm.
> - `createdAt`, `updatedAt`: Dấu vết thời gian để phục vụ thống kê."

### Q3 (PM): Tại sao tính năng Đăng nhập (Auth) và Phân quyền lại bị loại khỏi phạm vi v1 (Out-of-Scope)?
> **Ngô Sỹ Gia trả lời**:  
> "Trong phạm vi Lab 02 và giai đoạn đầu của đồ án sinh viên (khoảng 4-6 bạn trong 1 nhóm), việc dựng một hệ thống Auth (JWT, OAuth, Cookies, Sessions, Reset Password) sẽ ngốn đến 60% thời gian phát triển nhưng lại không mang lại giá trị nghiệp vụ quản lý ticket cốt lõi. Nhóm thống nhất giữ v1 hoàn toàn không cần login để mọi thành viên truy cập và cập nhật ticket nhanh nhất (Zero-friction access). Auth và Multi-tenant sẽ được xếp vào các milestone sau khi kiến trúc nền tảng đã vững chắc."

### Q4 (PM): Một con Bug được coi là 'Done' (Xong) khi nào?
> **Ngô Sỹ Gia trả lời**:  
> "Quy trình xử lý bug trong IssuePulse đi qua 4 trạng thái:
> 1. `OPEN`: Tester hoặc Dev phát hiện và log bug.
> 2. `IN_PROGRESS`: Một thành viên nhận việc và bắt tay vào fix code.
> 3. `RESOLVED`: Lập trình viên đã fix xong và đẩy mã nguồn lên môi trường test.
> 4. `CLOSED`: Tester hoặc Trưởng nhóm kiểm thử lại (re-verify) xác nhận bug không còn tái hiện thì mới đóng lại.  
> Tiêu chí nghiệm thu này đã được đưa thẳng vào US-01 và US-03 dưới dạng Given / When / Then."

### Q5 (PM): Làm thế nào để giải quyết nỗi đau 'đánh giá cảm tính' vào cuối kỳ môn học?
> **Ngô Sỹ Gia trả lời**:  
> "Thông qua US-04 (Summary Metrics) và lịch sử lưu trữ Ticket: Trưởng nhóm và Giảng viên chỉ cần nhìn vào bảng số liệu là biết chính xác: Có bao nhiêu ticket được tạo, bao nhiêu bug do ai fix, tỉ lệ hoàn thành task của từng thành viên trong nhóm ra sao. Mọi thứ đều được lưu trong SQLite và hiển thị minh bạch, chấm dứt tranh cãi cảm tính."

---

## 2. Bảng Phân Loại Tính Năng Theo Mô Hình MoSCoW

| Mã | Tên tính năng | Phân loại | Lý do lựa chọn & Tiêu chí quyết định |
|---|---|---|---|
| **US-01** | Trọn bộ CRUD Ticket REST API & UI | **MUST HAVE** | Xương sống của toàn bộ hệ thống; không có CRUD thì ứng dụng không thể vận hành. |
| **US-02** | Bộ lọc đa tiêu chí & Tìm kiếm từ khóa | **MUST HAVE** | Khi danh sách lên đến hàng chục ticket, không có bộ lọc sẽ gây rối mắt và trôi việc. |
| **US-03** | Chuyển đổi trạng thái nhanh (Quick Status) | **MUST HAVE** | Giúp lập trình viên cập nhật tiến độ ngay trên bảng chỉ với 1 click, không tốn thời gian. |
| **US-04** | Bảng widget số liệu thống kê (Metrics) | **MUST HAVE** | Cung cấp cái nhìn tức thời về sức khỏe đồ án cho Leader và Giảng viên hướng dẫn. |
| **US-05** | Xác thực Zod Schema & Chuẩn hóa lỗi HTTP | **MUST HAVE** | Bảo vệ tính toàn vẹn của dữ liệu, ngăn ngừa nhập rác vào cơ sở dữ liệu. |
| **US-06** | Tag thành viên (Assignee) theo danh sách nhóm | **SHOULD HAVE** | Tăng tính cam kết cá nhân; đã hỗ trợ trường text ở v1, sẽ nâng cấp dropdown ở v1.1. |
| **US-07** | Đính kèm Commit Hash / PR GitHub | **SHOULD HAVE** | Giúp truy vết mã nguồn; bổ sung ngay sau khi hoàn tất CRUD. |
| **US-08** | Bảng kéo thả Kanban Board | **SHOULD HAVE** | Trải nghiệm người dùng trực quan hơn dạng bảng; sẽ làm ở milestone tiếp theo. |
| **US-09** | Markdown preview cho mô tả ticket | **COULD HAVE** | Hỗ trợ tester dán log code hoặc bảng định dạng đẹp mắt; chưa cấp thiết ở v1. |
| **US-10** | Xuất báo cáo CSV / Excel | **COULD HAVE** | Tiện cho buổi nộp báo cáo cuối kỳ; có thể xuất trực tiếp từ DB nếu cần. |
| **US-11** | Chế độ Dark / Light theme | **COULD HAVE** | Thẩm mỹ cá nhân của lập trình viên; không ảnh hưởng logic hệ thống. |
| **US-12** | AI Auto-triage / Auto-categorize Bug | **WON'T HAVE** | Độ phức tạp cao, tốn chi phí API token; không phù hợp mục tiêu v1. |
| **US-13** | Chat thời gian thực (Realtime WebSocket) | **WON'T HAVE** | Đi ngược lại triết lý sản phẩm (loại bỏ thói quen chat trôi việc). |
| **US-14** | Mobile App Android / iOS | **WON'T HAVE** | Sinh viên lập trình chủ yếu ngồi máy tính; Responsive Web là đủ. |

---

## 3. Bảng Kết Quả Kiểm Thử Thủ Công 5 Thao Tác CRUD (Manual Verification)

Toàn bộ 5 thao tác CRUD cốt lõi đã được kiểm thử trực tiếp trên cả 2 tầng: Tầng REST API qua HTTP Client và Tầng Giao diện người dùng Web React.

| Thao tác | Kịch bản kiểm thử (Test Scenario) | Dữ liệu đầu vào (Payload / Action) | Kết quả kỳ vọng (Expected) | Kết quả thực tế (Actual) | Đánh giá |
|---|---|---|---|---|---|
| **1. CREATE (POST)** | Tạo một Ticket hợp lệ | `POST /api/tickets`<br>`{ "title": "Lỗi crash khi thanh toán", "category": "BUG", "priority": "HIGH", "status": "OPEN", "assignee": "Ngô Sỹ Gia" }` | HTTP 201 Created, trả về object Ticket có ID tự tăng, xuất hiện trên bảng UI | Trả về HTTP 201, ID = 1, createdAt tự sinh, thẻ số liệu Open tăng +1 | **PASS** |
| **2. VALIDATION (POST)** | Kiểm tra chặn tiêu đề rỗng | `POST /api/tickets`<br>`{ "title": "   ", "category": "BUG" }` | HTTP 400 Bad Request<br>`{ "error": "Tiêu đề phải có ít nhất 3 ký tự" }` | Trả về HTTP 400, thông báo lỗi đỏ hiển thị trên form, không ghi vào DB | **PASS** |
| **3. READ (GET)** | Lấy danh sách & Lọc theo trạng thái | `GET /api/tickets?status=OPEN`<br>Hoặc chọn dropdown trên giao diện | HTTP 200 OK, trả về mảng danh sách chỉ chứa các Ticket có `status: "OPEN"` | Bảng UI chỉ hiển thị các ticket Open, số lượng đếm khớp chính xác | **PASS** |
| **4. UPDATE (PUT)** | Cập nhật nhanh trạng thái Ticket | `PUT /api/tickets/1`<br>`{ "status": "IN_PROGRESS" }` | HTTP 200 OK, `status` đổi thành IN_PROGRESS, `updatedAt` được cập nhật mới | Trạng thái chuyển tức thì trên UI, badge đổi sang màu xanh sky, thông báo thành công hiển thị | **PASS** |
| **5. DELETE (DELETE)** | Xóa Ticket khỏi hệ thống | `DELETE /api/tickets/1`<br>Bấm nút 'Xóa' trên giao diện và xác nhận | HTTP 200 OK `{ "message": "Xóa ticket thành công" }`. Gọi lại `GET /api/tickets/1` trả về 404 | Ticket ID 1 biến mất khỏi giao diện, DB xóa sạch, các thẻ metrics giảm tương ứng | **PASS** |

---

## 4. Exit Ticket Của Sinh Viên Ngô Sỹ Gia

- **Họ và tên**: Ngô Sỹ Gia
- **MSSV**: Lab 02 - Kiến trúc & Thiết kế Phần mềm
- **Chủ đề**: Xây dựng nền tảng IssuePulse và thiết lập quy trình làm việc chuẩn hóa cho AI Coding Agent.

### Bài học thu hoạch (Exit Ticket) theo cấu trúc Given / When / Then:

#### 1. Về Kỹ năng Thiết kế Kiến trúc & Phân rã Yêu cầu (PRD & MoSCoW)
- **Given**: Khi đối mặt với một bài toán quản lý đồ án sinh viên có vô vàn tính năng tiềm năng (Auth, Chat, Kanban, AI, Notification).
- **When**: Tôi áp dụng mô hình MoSCoW và xây dựng tài liệu PRD v1 chặt chẽ với các User Stories có tiêu chí nghiệm thu định lượng (Given / When / Then).
- **Then**: Phạm vi dự án được gọt giũa rõ ràng, tập trung 100% vào thực thể cốt lõi `Ticket` và luồng CRUD RESTful chuẩn mực, loại bỏ hoàn toàn tình trạng "scope creep" (phình to phạm vi vô căn cứ).

#### 2. Về Kỹ năng Làm việc cùng AI Coding Agent (`CLAUDE.md`)
- **Given**: AI Agent (như Claude hoặc Antigravity) cần bối cảnh dự án để hỗ trợ lập trình chính xác mà không sinh mã lệch chuẩn hoặc phá hỏng cấu trúc monorepo.
- **When**: Tôi thiết lập file `CLAUDE.md` ngắn gọn dưới 150 dòng với đủ 6 mục bắt buộc (Project summary trích dẫn PRD, Tech stack, Exact commands, Folder structure, Coding conventions và Workflow rules).
- **Then**: Agent nắm bắt ngữ cảnh ngay lập tức, tuân thủ nghiêm ngặt quy ước mã lỗi `{ "error": "..." }`, bảo vệ an toàn biến môi trường và hỗ trợ đồng đội mới gia nhập dự án có thể `npm install` và `npm run dev` thành công ngay từ lần đầu tiên.

#### 3. Về Kỹ năng Triển khai Full-Stack Monorepo
- **Given**: Dự án cần sự đồng bộ giữa Express TypeScript ở Backend và React Vite ở Frontend.
- **When**: Cấu hình npm workspaces kết hợp Prisma SQLite và Zod schema validation ở cả 2 đầu.
- **Then**: Toàn bộ hệ thống hoạt động trơn tru, compile `npm run build` không lỗi type, mang lại trải nghiệm người dùng hiện đại và hiệu quả quản lý đồ án vượt trội.
