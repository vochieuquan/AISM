# Milestone M0: Problem Statement & Team Kick-off

## 1. Thông tin nhóm & Đề tài
- **Tên nhóm:** AISD DevTeam
- **Môn học:** AI-Assisted Software Development (AISD)
- **Thành viên:**
  - Võ Chiếu Quân (Product / Tech Lead)
  - Ngô Sỹ Gia (QA / Reviewer)
- **Đề tài:** Nền tảng Điều phối & Quản lý Nhiệm vụ Nhóm Sinh viên Tích hợp AI (AI-Powered Student Project & Issue Tracker)

---

## 2. Người dùng mục tiêu (Target Users)
Sinh viên đại học năm 3, năm 4 chuyên ngành Công nghệ Thông tin, Kỹ thuật Phần mềm đang thực hiện các đồ án môn học lớn (Bài tập lớn, Đồ án chuyên ngành, Khóa luận tốt nghiệp) theo nhóm từ 3 đến 5 người.

---

## 3. Nỗi đau thực tế cụ thể (Pain Point)
1. **Trôi tin nhắn & Thất lạc yêu cầu:** Các nhóm sinh viên thường trao đổi bài tập qua các kênh chat thông thường (Zalo, Facebook Messenger). Các yêu cầu sửa lỗi, tính năng mới và deadline thảo luận thường bị trôi nhanh chóng, không có hệ thống lưu vết hay phân loại độ ưu tiên.
2. **Thiếu liên kết giữa Task và Source Code:** Sinh viên cập nhật tiến độ thủ công, không có cơ chế tự động liên kết các commit hoặc Pull Request trên GitHub với từng task, dẫn đến tình trạng "báo cáo đã xong nhưng code chưa merge".
3. **Phân chia khối lượng công việc không minh bạch:** Cuối kỳ thường xảy ra mâu thuẫn nội bộ khi đánh giá điểm thành viên (Peer Review) do thiếu báo cáo chi tiết về số lượng task thực tế và mức độ đóng góp của từng người.

---

## 4. Giải pháp đề xuất
Xây dựng nền tảng quản lý công việc tinh gọn (Kanban board) kết hợp tự động hóa qua AI:
- Bảng Kanban trực quan với 3 trạng thái chuẩn (To do, Doing, Done).
- Gắn thẻ định danh cho từng task (`#task-id`) tự động đồng bộ qua Git Webhook / GitHub Actions.
- Tự động cảnh báo task trễ hạn hoặc xung đột phân công thông qua AI Assistant.
- Báo cáo số liệu đóng góp minh bạch hỗ trợ đánh giá công bằng vào cuối đồ án.
