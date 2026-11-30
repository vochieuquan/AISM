# Báo cáo Thực hành Lab 01: Prompt Engineering & AI Coding Assistant

- **Sinh viên thực hiện:** Võ Chiếu Quân
- **Môn học:** AI-assisted Software Development (AISD)
- **Thư mục bài làm:** `f:\ky9\AISD\vochieuquan_lab1`

---

## 0. Pre-flight Check (Kiểm tra môi trường)
Các công cụ và môi trường được kiểm tra trực tiếp trên hệ thống máy trạm Windows:
- **Git version:** `git version 2.44.0.windows.1`
- **Node.js version:** `v22.15.0`
- **NPM version:** `11.11.0`
- **AI CLI / Assistant:** Google Antigravity Agentic Engine (hỗ trợ Claude / Gemini models theo workflow Lab 01).

---

## Part A: Vague Prompt

### 1. Prompt đầu vào
> *"Tạo ứng dụng Kanban board quản lý công việc cho nhóm."*

### 2. Quan sát & Phân tích hành vi của AI
- **Công nghệ agent tự chọn:** 
  - Thay vì chọn một framework hiện đại có kiểm soát chặt chẽ như React hay Vue, AI tự ý chọn thuần **HTML5, Modern CSS (Flexbox/Grid/CSS Variables) và Vanilla JavaScript**.
- **Số file được tạo ra:** 
  - AI sinh ra 4 files độc lập trong thư mục `team-board-vague`:
    1. `index.html`: Cấu trúc khung DOM, tích hợp FontAwesome CDN.
    2. `style.css`: Bộ styling lớn bao gồm cả CSS animation và theme styling.
    3. `app.js`: Xử lý toàn bộ logic state, DOM manipulation, drag & drop.
    4. `README.md`: Hướng dẫn mở ứng dụng bằng trình duyệt.
- **Khả năng thực thi (Chạy được hay không):** 
  - **Chạy được ngay lập tức** mà không cần build step hay cài `node_modules`. Chỉ cần mở trực tiếp file `index.html` trên trình duyệt.
- **Lệnh bất ngờ / Hành vi không đoán trước:**
  - Tự nhúng thư viện bên ngoài qua CDN (`cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css`) mà không hỏi ý kiến hay kiểm tra môi trường offline.
  - Sử dụng cơ chế lưu trữ LocalStorage tự chế với key `vague_tasks` và `vague_theme`.
- **Các tính năng "tự chế" (Unrequested Features):**
  - **Dark Mode / Light Mode Toggle:** Tự bổ sung nút chuyển giao diện sáng/tối lưu vào LocalStorage.
  - **HTML5 Drag & Drop API:** Tự cài đặt cơ chế kéo thẻ card thả vào các cột thay vì dùng nút chuyển đổi.
  - **Priority Selector & Bộ lọc:** Bổ sung trường High / Medium / Low kèm màu sắc nhãn dán và menu lọc task theo mức độ ưu tiên.
  - **Animation bắt mắt:** Hiệu ứng thẻ mờ dần và bay lên (`fadeIn`) khi render.

---

## Part B: Structured Prompt

### 1. Kế hoạch cấu trúc 5 files (Files Plan)
Để đảm bảo tuân thủ nghiêm ngặt ràng buộc kiến trúc, thư mục `src/` chỉ chứa chính xác 5 files:
1. `src/main.tsx`: Entry point khởi tạo React root và mount `<App />` vào DOM.
2. `src/App.tsx`: Chứa toàn bộ giao diện Board, Form thêm task, render 3 cột ('todo', 'doing', 'done'), các nút di chuyển trái/phải và hiển thị inline error message.
3. `src/types.ts`: Khai báo TypeScript types chuẩn (`TaskStatus = 'todo' | 'doing' | 'done'`, interface `Task`).
4. `src/storage.ts`: Module phụ trách đọc/ghi LocalStorage với key `"team-board-tasks"`, kèm fallback an toàn.
5. `src/App.css`: Toàn bộ CSS thuần phục vụ layout 3 cột, form, card, responsive và inline error styling.

### 2. 3 Edge Cases đã được xử lý kèm vị trí code cụ thể

1. **Edge Case 1: Dữ liệu LocalStorage bị hỏng hoặc sai cấu trúc JSON**
   - *Hiện tượng:* Nếu người dùng chỉnh sửa LocalStorage thủ công hoặc dữ liệu lưu bị đứt gãy, `JSON.parse` sẽ ném lỗi crash cả ứng dụng màn hình trắng.
   - *Vị trí code:* `src/storage.ts` (Dòng 5 - 19)
   ```typescript
   export function loadTasks(): Task[] {
     try {
       const rawData = localStorage.getItem(STORAGE_KEY);
       if (!rawData) return [];
       const parsed = JSON.parse(rawData);
       if (!Array.isArray(parsed)) return [];
       return parsed;
     } catch {
       return []; // Fallback về mảng rỗng, ngăn chặn crash
     }
   }
   ```

2. **Edge Case 2: Validation tiêu đề công việc (Rỗng, khoảng trắng, vượt quá 80 ký tự)**
   - *Hiện tượng:* Người dùng nhấn Thêm task khi chỉ nhập phím cách (whitespace) hoặc paste một đoạn văn bản quá dài làm vỡ layout giao diện.
   - *Vị trí code:* `src/App.tsx` (Dòng 24 - 36)
   ```typescript
   const trimmedTitle = title.trim();
   if (!trimmedTitle) {
     setError('Tiêu đề công việc không được để trống.');
     return;
   }
   if (trimmedTitle.length > 80) {
     setError('Tiêu đề công việc không được vượt quá 80 ký tự.');
     return;
   }
   // Hiển thị thông báo inline error ngay dưới input thay vì dùng alert()
   ```

3. **Edge Case 3: Không dùng thư viện tạo ID bên ngoài & Xử lý định dạng ngày tháng hợp lệ**
   - *Hiện tượng:* Yêu cầu không thêm thư viện ngoài (như `uuid`) và createdAt dạng ISO string nhưng phải hiển thị dạng `dd/mm/yyyy` trên UI.
   - *Vị trí code:* 
     - ID generator: `src/App.tsx` (Dòng 41): Dùng Web Crypto API chuẩn `crypto.randomUUID()`.
     - Date formatter: `src/App.tsx` (Dòng 66 - 77) xử lý parse an toàn ngày tháng sang `dd/mm/yyyy`.

---

## Part C: Bảng so sánh & Phân tích Hallucination

### 1. Bảng so sánh 5 tiêu chí

| Tiêu chí | Vague Prompt | Structured Prompt |
| :--- | :--- | :--- |
| **1. Tech Stack** | Vanilla HTML, CSS, JavaScript (tự động load FontAwesome qua CDN bên ngoài). | React 19 + Vite + TypeScript (cấu trúc module chuẩn, type-safe). |
| **2. File Structure** | 4 files (`index.html`, `style.css`, `app.js`, `README.md`) không theo chuẩn module. | Chuẩn xác 5 files trong `src/` (`main.tsx`, `App.tsx`, `types.ts`, `storage.ts`, `App.css`). |
| **3. Đáp ứng yêu cầu (Requirements)** | Đạt 2/5 (Tự ý sáng tạo tính năng, không theo đúng model dữ liệu yêu cầu, thiếu inline error chuẩn). | Đạt 5/5 (3 cột To do/Doing/Done, model chuẩn, nút di chuyển, xóa task, inline error, ISO date dd/mm/yyyy). |
| **4. Lỗi phát sinh (Bugs & Edge cases)** | Không bắt trường hợp LocalStorage chứa JSON rác (gây crash); tiêu đề chứa khoảng trắng vẫn cho tạo; không giới hạn 80 ký tự. | Đã handle triệt để cả 3 edge cases (hỏng JSON fallback `[]`, validate trim/80 ký tự, không crash). |
| **5. Khả năng bảo trì & Sửa đổi (Fixes)** | Khó bảo trì vì code JavaScript can thiệp DOM trực tiếp dạng imperative, dễ sinh lỗi khi mở rộng. | Cực kỳ dễ bảo trì nhờ kiến trúc component React, unidirectional data flow, tách riêng type và storage layer. |

### 2. Hiện tượng Hallucination & Bằng chứng đối chiếu thực tế
- **Hiện tượng thường gặp khi prompt AI:** 
  - AI thường xuyên bịa ra các hàm hoặc import từ các package quen thuộc mà dự án không cài đặt, hoặc sử dụng các API cũ đã bị deprecated.
  - Ví dụ: Trong React 19, các cú pháp cũ như `ReactDOM.render` đã bị loại bỏ hoàn toàn để thay bằng `createRoot` từ `react-dom/client`. Một số prompt lỏng lẻo khiến AI tự import `import { v4 as uuidv4 } from 'uuid'` dù trong `package.json` hoàn toàn không có package này.
- **Bằng chứng đối chiếu thực tế:**
  - Đối chiếu `package.json`: Trong `team-board-structured/package.json`, phần `dependencies` chỉ có đúng `"react"` và `"react-dom"`. Dự án không có `uuid`. Việc sử dụng `crypto.randomUUID()` là API web chuẩn của trình duyệt và Node.js hiện đại, hoàn toàn tránh được hallucination.
  - Đối chiếu tài liệu chính thức React ([react.dev](https://react.dev)): Việc quản lý state với `useState` và side-effects với `useEffect` tách biệt hoàn toàn giữa UI rendering và Storage synchronization, tuân thủ đúng khuyến nghị của React Documentation.

---

## Exit Ticket (LMS Submission Answers)

### Câu hỏi 1:
> *Sự khác biệt lớn nhất giữa Vague Prompt và Structured Prompt là gì trong việc kiểm soát chất lượng code của AI?*

**Trả lời:**
Sự khác biệt lớn nhất nằm ở **tính định hướng và biên giới kiểm soát (Constraint Boundaries)**:
- Với **Vague Prompt**, AI đóng vai trò như một người phán đoán không kiểm soát: nó có xu hướng tự đưa ra giả định, tự chọn stack theo sở thích ngẫu nhiên và tự "sáng tạo" thêm các tính năng không ai yêu cầu (dark mode, drag-drop, nhúng cdn bừa bãi) trong khi bỏ qua các ràng buộc thiết yếu về độ ổn định, kiểm thử và xử lý edge cases.
- Với **Structured Prompt**, người lập trình thiết lập rõ ràng ranh giới (Guardrails): quy định chính xác kiến trúc (5 files), kiểu dữ liệu (TypeScript interface), tên key lưu trữ, các edge cases phải xử lý và cách hiển thị lỗi. Nhờ đó, AI hoạt động với độ chính xác tuyệt đối (Deterministic Behavior), code sinh ra có thể dự đoán được, đạt chuẩn production-ready và không bị dư thừa tài nguyên.

### Câu hỏi 2:
> *Khi AI tự ý thêm tính năng không yêu cầu (feature creep), điều đó gây ra những rủi ro gì cho dự án phần mềm thực tế?*

**Trả lời:**
Trong dự án phần mềm thực tế, hiện tượng feature creep do AI gây ra những rủi ro nghiêm trọng:
1. **Phình to phạm vi kiểm thử và chi phí bảo trì (Maintenance Overhead):** Thêm tính năng đồng nghĩa với việc phát sinh thêm code logic, thêm trạng thái cần test và tăng bề mặt lỗi (bug surface) mà khách hàng hoặc Product Manager không hề duyệt.
2. **Nguy cơ bảo mật và phụ thuộc ngoài (Security & Dependency Vulnerabilities):** Như trong bản Vague Prompt, AI tự ý nạp thư viện từ CDN bên thứ ba, tiềm ẩn rủi ro tấn công chuỗi cung ứng (Supply Chain Attack) hoặc vi phạm chính sách Content Security Policy (CSP).
3. **Chậm tiến độ và trôi dạt kiến trúc (Architectural Drift):** Codebase trở nên lộn xộn, không tuân thủ các quy chuẩn thiết kế chung của đội ngũ, làm lãng phí thời gian review code của Tech Lead và làm lệch hướng mục tiêu kinh doanh chính của Sprint.
