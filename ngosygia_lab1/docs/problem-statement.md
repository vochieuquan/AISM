# Problem Statement: Hệ Thống Quản Lý Lỗi & Tính Năng Nhóm Sinh Viên (Student Team Issue & Feature Tracker)

- **Môn học**: Kiến trúc & Thiết kế Phần mềm (AISD) / Đồ án Công nghệ phần mềm (Capstone Project)
- **Sinh viên thực hiện**: Ngô Sỹ Gia
- **Giai đoạn**: M0 - Xác định bài toán & Khảo sát nghiệp vụ

---

## 1. Bối cảnh thực tế (Context)
Trong các học phần chuyên ngành Công nghệ thông tin như Phát triển Ứng dụng Web, Công nghệ phần mềm (SWE) và Đồ án tốt nghiệp (Capstone Project), sinh viên thường phải làm việc theo nhóm từ 4 đến 6 người trong khoảng thời gian từ 10 đến 15 tuần. 

Do thói quen sinh hoạt và học tập, phần lớn các nhóm sinh viên lựa chọn các kênh nhắn tin tức thời phổ biến như **Zalo, Facebook Messenger hoặc Discord** làm kênh trao đổi và điều phối công việc chính. Mặc dù các công cụ này rất tiện lợi cho việc trò chuyện thông thường, nhưng khi áp dụng vào việc quản lý quy trình kỹ thuật phần mềm (Agile/Scrum), chúng bộc lộ những hạn chế vô cùng nghiêm trọng.

---

## 2. Nỗi đau thực tế (Core Pain Points)

### 2.1. Trôi tin nhắn và thất lạc yêu cầu (Information Fragmentation & Message Drift)
- Mọi yêu cầu tính năng, báo lỗi (bug report), và liên kết tài liệu thiết kế (Figma, Swagger API, Google Docs) đều được ném vào một hoặc hai group chat chung.
- Sau một buổi tối thảo luận hoặc vài chục tin nhắn phiếm, các thông tin chỉ định việc quan trọng bị đẩy lên trên và hoàn toàn bị trôi. Sinh viên thường xuyên hỏi lại: *"Hôm trước thống nhất ai làm API này?", "Cái bug nút thanh toán ai nhận chưa?"*.

### 2.2. Mất đồng bộ về tiến độ thực tế (Lack of Transparency & Status Drift)
- Không có một bảng điều khiển tập trung thể hiện ai đang làm gì (Work in Progress), task nào đang bị nghẽn (Blocker), và task nào đã hoàn thành để chuyển giao cho Tester.
- Trưởng nhóm (Leader) phải liên tục nhắn tin hỏi từng thành viên về tiến độ, tạo cảm giác áp lực (micromanagement) nhưng vẫn không nắm bắt được bức tranh tổng thể.
- Hiện tượng "cháy deadline": Đến trước buổi Sprint Review hoặc demo với Giảng viên hướng dẫn 1-2 ngày, nhóm mới tá hỏa phát hiện ra các task phụ thuộc nhau (dependencies) vẫn chưa xong.

### 2.3. Đứt gãy kết nối giữa Quản lý Task và Mã nguồn (Disconnect Between Tasks and Git Commits)
- Thành viên commit mã nguồn lên GitHub/GitLab mà không liên kết với bất kỳ mã định danh công việc (Issue ID) nào.
- Khi xuất hiện xung đột mã nguồn (merge conflict) hoặc lỗi phát sinh trên môi trường staging, không ai truy vết được commit nào gây ra lỗi và tính năng đó do ai chịu trách nhiệm triển khai.

### 2.4. Khó khăn trong việc đánh giá công bằng đóng góp của thành viên (Evaluation Inequality)
- Cuối kỳ, giảng viên yêu cầu báo cáo phần trăm đóng góp của từng sinh viên. Các nhóm thường rơi vào tranh cãi hoặc đánh giá cảm tính do không có lịch sử ghi nhận dữ liệu công việc cụ thể, minh bạch.

---

## 3. Giải pháp đề xuất (Proposed Solution)

Phát triển hệ thống **Student Issue & Feature Tracker (SIFT)** – Nền tảng quản lý công việc và vòng đời phát triển phần mềm tinh gọn, tối ưu riêng cho đặc thù sinh viên đại học:

### 3.1. Bảng Kanban tương tác trực quan theo Sprint
- Trực quan hóa toàn bộ luồng công việc qua các cột: **Backlog -> To do -> In Progress -> Code Review -> Done**.
- Thẻ công việc (Task Card) bắt buộc chứa: Tiêu đề rõ ràng, mô tả chấp nhận (Acceptance Criteria), người chịu trách nhiệm (Assignee), độ ưu tiên (Priority), và ngày hạn định (Due Date).

### 3.2. Tích hợp liên kết Git Webhook tự động
- Tích hợp nhẹ nhàng với GitHub/GitLab repository của nhóm.
- Khi thành viên tạo branch hoặc commit chứa cú pháp `#issue-id` (ví dụ: `fix: resolve auth token refresh #TASK-102`), hệ thống tự động:
  - Chuyển trạng thái task sang **In Progress** hoặc **In Review**.
  - Đính kèm link commit và pull request vào thẻ công việc tương ứng.

### 3.3. Thông báo tập trung (Centralized Notification Hub)
- Tích hợp thông báo ngắn gọn về kênh Zalo/Discord thông qua Webhook Bot khi: Có task mới được giao, task bị trễ hạn, hoặc có pull request cần review gấp.
- Loại bỏ hoàn toàn việc chat thủ công để nhắc việc.

### 3.4. Báo cáo & Thống kê đóng góp minh bạch (Agile Metrics)
- Biểu đồ Burndown Chart đơn giản phản ánh tiến độ hoàn thành sprint.
- Bảng tổng kết số lượng task, bug đã xử lý của từng thành viên, làm căn cứ minh bạch cho buổi đánh giá cuối môn học.

---

## 4. Mục tiêu và Giá trị mang lại (Expected Outcomes)
- **Giảm 80% thời gian trao đổi vụn vặt** về việc hỏi thăm trạng thái task trên group chat.
- **Loại bỏ 100% tình trạng bỏ quên task** hoặc làm trùng lặp chức năng giữa các thành viên.
- **Tăng tính kỷ luật và tính chuyên nghiệp** trong kỹ năng làm việc nhóm, chuẩn bị hành trang thực tế cho sinh viên trước khi bước vào môi trường doanh nghiệp.
