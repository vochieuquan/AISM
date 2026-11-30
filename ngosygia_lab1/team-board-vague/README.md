# Team Task Board (Vague Prompt Version)

Ứng dụng Agile Kanban Board cho nhóm sinh viên được sinh ngẫu hứng bởi AI Agent khi nhận một prompt mơ hồ (Vague Prompt):
> *"Tạo một ứng dụng Kanban board quản lý công việc cho nhóm sinh viên, giao diện đẹp và dùng được ngay."*

## 1. Công nghệ sử dụng
- **HTML5, CSS3, JavaScript (ES6+) thuần** - Không dùng framework hay bundler.
- **Web Audio API**: Tự động tổng hợp âm thanh (Synthesizer Beep/Chime) trực tiếp trong browser mà không cần tải file MP3 bên ngoài.
- **HTML5 Drag and Drop API**: Kéo thả task trực tiếp giữa các cột To Do, In Progress, Done.
- **LocalStorage**: Lưu trữ dữ liệu với key tự chọn `TASK_BOARD_VAGUE_DATA_2026`.

## 2. Tính năng tự phát sinh ngoài mong đợi (Scope Creep)
- 🔊 **Sound Effects**: Phát tiếng "pop" khi tạo/chuyển task, tiếng "chime hợp âm" khi hoàn thành (Done), tiếng trầm khi xóa task.
- 🔍 **Realtime Search & Filter**: Tìm kiếm theo tên task hoặc người phụ trách; lọc theo nhãn công việc (Frontend, Backend, Database, Bug/Urgent).
- 🏷️ **Tag Badges đa sắc**: Tự động gán nhãn màu sinh động cho từng loại nhiệm vụ.
- 📊 **Live Stats Widget**: Thanh tiến độ (Progress bar) tính toán phần trăm hoàn thành theo thời gian thực.
- 🌓 **Dark Mode / Light Mode**: Hỗ trợ chuyển đổi chủ đề sáng tối có lưu cấu hình vào LocalStorage.

## 3. Hướng dẫn chạy
Không cần cài đặt `npm` hay server phức tạp.
1. Mở trực tiếp file `index.html` bằng bất kỳ trình duyệt nào (Chrome, Edge, Firefox).
2. Hoặc sử dụng Live Server trong VS Code: Right click `index.html` -> Chọn **Open with Live Server**.
