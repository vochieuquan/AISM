# Team Task Board (Vague Prompt Version)

Dự án được tạo ra dựa trên prompt mở (vague prompt): *"Tạo ứng dụng Kanban board quản lý công việc cho nhóm"*.

## Đặc điểm của phiên bản Vague Prompt
- **Công nghệ tự chọn:** Thuần HTML5, Modern CSS (CSS Grid, Flexbox, CSS Variables), Vanilla JavaScript.
- **Tính năng tự sáng tạo (unrequested features):**
  - Toggle chế độ Sáng / Tối (Dark Mode / Light Mode).
  - Tương tác kéo thả trực tiếp (HTML5 Drag and Drop API) giữa các cột.
  - Phân loại độ ưu tiên (Priority: High, Medium, Low) kèm màu sắc và bộ lọc task theo priority.
  - Hiệu ứng animation chuyển động mượt mà.
  - Lưu trạng thái vào `localStorage` (`vague_tasks` & `vague_theme`).

## Cách mở và sử dụng
1. Mở file `index.html` trực tiếp bằng bất kỳ trình duyệt nào (Chrome, Edge, Firefox).
2. Hoặc sử dụng Live Server trong VS Code / Antigravity IDE:
   ```bash
   npx serve .
   ```
3. Nhập tiêu đề công việc, người nhận việc, mức độ ưu tiên và ấn **Thêm Task**.
4. Kéo thả thẻ task giữa các cột **To Do**, **In Progress**, **Completed** hoặc bấm nút thùng rác để xóa.
