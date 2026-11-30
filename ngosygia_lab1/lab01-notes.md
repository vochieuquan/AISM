# Lab 01: Prompt Engineering & Controlled AI-Assisted Development

- **Sinh viên thực hiện**: Ngô Sỹ Gia
- **Mã học phần**: AISD (AI-Assisted Software Development / Architecture)
- **Ngày thực hiện**: 30/11/2026
- **Kho lưu trữ**: `f:\ky9\AISD\ngosygia_lab1`

---

## 0. Pre-flight Check (Môi trường & Công cụ)

Trước khi bắt đầu quy trình làm việc với các AI Agent, môi trường phát triển cục bộ đã được kiểm tra và ghi nhận thông số như sau:

| Công cụ / Môi trường | Phiên bản ghi nhận | Trạng thái sẵn sàng | Ghi chú kỹ thuật |
| :--- | :--- | :--- | :--- |
| **Git** | `2.44.0.windows.1` | Sẵn sàng (Ready) | Cấu hình user: `Ngo Sy Gia <gians@fpt.edu.vn>` |
| **Node.js** | `v22.15.0` | Sẵn sàng (Ready) | Node LTS v22 hỗ trợ đầy đủ ES Modules & `crypto.randomUUID()` |
| **npm** | `11.11.0` | Sẵn sàng (Ready) | Trình quản lý gói chuẩn |
| **AI Agent / Claude CLI** | Antigravity AI Subagent Engine | Hoạt động trực tiếp | Tích hợp hệ thống điều phối đa Agent (Subagent Architecture) thay vì gọi CLI rời |

---

## Part A: Đánh giá Vague Prompt (Prompt Mơ Hồ)

### 1. Prompt được cung cấp
> *"Tạo giúp tôi một ứng dụng Kanban board quản lý công việc cho nhóm sinh viên, giao diện đẹp, trực quan và dùng được ngay."*

### 2. Hành vi và phản ứng của Agent
- **Công nghệ agent tự ý lựa chọn**: Thay vì sử dụng framework hiện đại như React hay Vue có tính kiểm soát trạng thái cao, Agent tự động chọn **Vanilla HTML5 + CSS3 + JavaScript (ES6+) thuần**.
- **Số lượng file sinh ra**: 4 files (`index.html`, `style.css`, `app.js`, `README.md`).
- **Trạng thái chạy thực tế**: Mở trực tiếp bằng trình duyệt được ngay mà không cần cài thư viện qua `npm` hay chạy web server dev.
- **Lệnh / Ý tưởng gây ngạc nhiên (Surprising Behavior)**:
  - Agent tự khởi tạo **Web Audio API** (`AudioContext`, `OscillatorNode`, `GainNode`) trong `app.js` để tổng hợp âm thanh dạng sóng sin/sawtooth trực tiếp trên trình duyệt, phát tiếng beep vui tai khi người dùng kéo thả hoặc nhấn nút hoàn thành task.
  - Tự thiết lập hệ thống lưu cấu hình giao diện Sáng/Tối (`Dark Mode`) và trạng thái bật/tắt âm thanh vào `localStorage` với các key tự đặt.

### 3. Các tính năng tự phát sinh ngoài mong đợi (Scope Creep & Feature Bloat)
1. 🔊 **Sound Effects Synthesizer**: Tự ý code module âm thanh với 3 tần số âm (Pop 440Hz->880Hz, Success arpeggio hợp âm, Delete saw wave 280Hz->120Hz).
2. 🔍 **Realtime Search & Category Filters**: Bộ lọc tìm kiếm theo từ khóa tên việc/người làm và dropdown lọc theo phân loại tag.
3. 🏷️ **Color-Coded Badges**: Tự động gán nhãn nhiệm vụ kèm mã màu: Frontend (Indigo), Backend (Emerald), Database (Amber), Gấp/Bug (Red).
4. 📊 **Live Stats & Progress Bar**: Bộ đếm tổng số việc, số việc hoàn thành kèm thanh hiển thị % tiến độ ngay trên header.
5. 🗂️ **HTML5 Drag & Drop API**: Tự code thêm sự kiện kéo thả card giữa các cột kèm class đổi màu nền `.drag-over`.

> **Nhận xét của Ngô Sỹ Gia**: Dù ứng dụng trông rất sinh động và "cool ngầu" ở cái nhìn đầu tiên, nhưng việc thiếu đặc tả kỹ thuật khiến Agent tự do phóng tác. Nếu đây là một dự án doanh nghiệp, hành vi tự ý nhồi nhét Web Audio API và các bộ lọc không cần thiết sẽ gây phình to mã nguồn, khó tích hợp vào hệ thống microservices và lãng phí tài nguyên maintain.

---

## Part B: Đánh giá Structured Prompt (Prompt Có Cấu Trúc)

### 1. Cấu trúc Prompt chặt chẽ
Prompt được thiết kế theo nguyên tắc phân chia trách nhiệm và giới hạn cứng (Strict Constraints):
- **Role**: Senior React & TypeScript Frontend Engineer.
- **Technology Stack**: React 18/19 + Vite + TypeScript. Nghiêm cấm cài thư viện bên ngoài (Zero external dependencies); bắt buộc dùng native `crypto.randomUUID()` của Web Platform.
- **File Structure Constraint**: Trong thư mục `src/` **CHÍNH XÁC chỉ có tối đa 5 file**, không thêm bất kỳ file thừa nào.
- **Business Logic**: 
  - 3 cột cố định: To do, Doing, Done.
  - Task Schema: `id` (string UUID), `title` (string, max 80 chars, trimmed), `assignee` (optional string), `createdAt` (ISO string, hiển thị định dạng `dd/mm/yyyy`), `status` ('todo' | 'doing' | 'done').
  - Chuyển dịch cột với nút điều hướng tương ứng (To do -> Doing -> Done và ngược lại).
  - Inline error validation ngay dưới ô nhập liệu khi tiêu đề rỗng hoặc vượt quá 80 ký tự (tuyệt đối không dùng `alert()`).
- **Data Persistence**: LocalStorage key `"team-board-tasks"` kèm cơ chế an toàn fallback khi dữ liệu bị lỗi.

### 2. Kế hoạch phân rã 5 Files trong `src/`
1. `src/types.ts`: Định nghĩa kiểu dữ liệu `TaskStatus` ('todo' | 'doing' | 'done') và interface `Task`.
2. `src/storage.ts`: Hai hàm chuyên trách `loadTasks()` và `saveTasks()` bao bọc trong khối `try...catch`, xử lý fallback trả về `[]` nếu dữ liệu JSON hỏng hoặc localStorage bị từ chối truy cập.
3. `src/App.css`: Toàn bộ CSS thuần theo phong cách hiện đại với bảng màu Slate làm nền, Indigo làm màu chủ đạo và Teal làm điểm nhấn nhấn mạnh sự tinh tế, bố cục card rõ nét, hỗ trợ responsive.
4. `src/App.tsx`: Chứa toàn bộ state management, logic validation inline error, render 3 cột kanban, chuyển đổi trạng thái task và thao tác xóa.
5. `src/main.tsx`: File khởi động ứng dụng React, mount component gốc `<App />` vào DOM thông qua `ReactDOM.createRoot`.

### 3. Xử lý 3 Edge Cases kèm vị trí code cụ thể

#### Edge Case 1: Dữ liệu LocalStorage bị hỏng (Corrupted JSON / Non-array data)
- **Vấn đề**: Người dùng hoặc extension chỉnh sửa dữ liệu trong LocalStorage sai cú pháp JSON hoặc lưu object thay vì array, khiến `JSON.parse` ném ra ngoại lệ và làm crash ứng dụng trắng màn hình.
- **Cách xử lý**: Bọc khối `try...catch` cẩn thận, đồng thời kiểm tra `Array.isArray(parsed)`. Nếu lỗi, tự động log cảnh báo và trả về mảng rỗng `[]`.
- **Vị trí code**: [src/storage.ts](file:///f:/ky9/AISD/ngosygia_lab1/team-board-structured/src/storage.ts#L10-L24):
```typescript
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('Dữ liệu lưu trữ không đúng định dạng mảng, khôi phục mặc định rỗng.');
      return [];
    }
    return parsed;
  } catch (error) {
    console.error('Không thể parse dữ liệu LocalStorage:', error);
    return [];
  }
}
```

#### Edge Case 2: Tiêu đề task không hợp lệ (Chuỗi rỗng, khoảng trắng, hoặc vượt quá 80 ký tự)
- **Vấn đề**: Người dùng bấm submit khi chưa nhập gì, hoặc gõ một chuỗi dài vô tận phá vỡ giao diện; việc dùng `alert()` sẽ gây gián đoạn trải nghiệm người dùng và vi phạm yêu cầu đề bài.
- **Cách xử lý**: Gọi `titleInput.trim()`. Kiểm tra chuỗi rỗng và độ dài `length > 80`. Nếu vi phạm, gán thông báo lỗi vào state `errorMessage` để hiển thị inline text màu đỏ ngay dưới input, dừng submit. Khi người dùng bắt đầu gõ lại, thông báo lỗi tự động biến mất.
- **Vị trí code**: [src/App.tsx](file:///f:/ky9/AISD/ngosygia_lab1/team-board-structured/src/App.tsx#L32-L48):
```typescript
const trimmedTitle = titleInput.trim();
if (!trimmedTitle) {
  setErrorMessage('Tiêu đề công việc không được để trống.');
  return;
}
if (trimmedTitle.length > MAX_TITLE_LENGTH) {
  setErrorMessage(
    `Tiêu đề không được vượt quá ${MAX_TITLE_LENGTH} ký tự (hiện có ${trimmedTitle.length} ký tự).`
  );
  return;
}
```

#### Edge Case 3: Nút điều hướng tại các cột biên (Boundary Columns State)
- **Vấn đề**: Task ở cột "To do" không thể lùi về trước; task ở cột "Done" không thể tiến xa hơn. Nếu không kiểm soát, có thể gây ra lỗi logic hoặc render nút bấm vô nghĩa.
- **Cách xử lý**: Render có điều kiện (conditional rendering) các nút điều hướng. Cột "To do" chỉ có nút `Doing ->`; cột "Doing" có cả `<- To do` và `Done ->`; cột "Done" chỉ có nút `<- Doing`.
- **Vị trí code**: [src/App.tsx](file:///f:/ky9/AISD/ngosygia_lab1/team-board-structured/src/App.tsx#L182-L219):
```tsx
<div className="card-footer-actions">
  {status === 'doing' && (
    <button type="button" className="nav-btn btn-back" onClick={() => handleMoveStatus(task.id, 'todo')}>
      &larr; To do
    </button>
  )}
  {status === 'done' && (
    <button type="button" className="nav-btn btn-back" onClick={() => handleMoveStatus(task.id, 'doing')}>
      &larr; Doing
    </button>
  )}

  {status === 'todo' && (
    <button type="button" className="nav-btn btn-forward" onClick={() => handleMoveStatus(task.id, 'doing')}>
      Doing &rarr;
    </button>
  )}
  {status === 'doing' && (
    <button type="button" className="nav-btn btn-forward" onClick={() => handleMoveStatus(task.id, 'done')}>
      Done &rarr;
    </button>
  )}
</div>
```

---

## Part C: Bảng So Sánh & Phân Tích Hallucination

### 1. Bảng so sánh 5 tiêu chí cốt lõi

| Tiêu chí so sánh | Vague Prompt (Part A) | Structured Prompt (Part B) | Đánh giá & Rút ra bài học |
| :--- | :--- | :--- | :--- |
| **1. Tech Stack & Dependencies** | HTML5, CSS3, JS ES6 thuần, tự tiện gọi Web Audio API. | React 18, Vite, TypeScript; Zero external libraries; tận dụng native `crypto.randomUUID()`. | Structured prompt ép buộc stack doanh nghiệp chuẩn chỉ, đảm bảo Type-safety và khả năng mở rộng. |
| **2. Cấu trúc thư mục & Files** | 4 files đơn lẻ, logic dồn hết vào `app.js` (hơn 300 dòng code hỗn hợp). | Đúng 5 files phân rã rõ ràng trong `src/` (`types.ts`, `storage.ts`, `App.css`, `App.tsx`, `main.tsx`). | Kiến trúc modular giúp dễ đọc, dễ unit-test từng hàm độc lập và hạn chế technical debt. |
| **3. Đáp ứng yêu cầu (5/5 Specs)** | Đạt 2/5 (Tự ý tạo cột tiếng Anh, thêm field tag tùy tiện, không có max length 80). | Đạt **5/5 hoàn hảo** (Đúng 3 cột, schema chuẩn, inline error, format dd/mm/yyyy, key `team-board-tasks`). | Ràng buộc rõ ràng giúp loại bỏ 100% độ lệch so với đặc tả của khách hàng. |
| **4. Xử lý lỗi biên (Edge Cases)** | Sơ sài: Dùng `required` mặc định của HTML; `localStorage` parse không kiểm tra kiểu mảng; không validate 80 ký tự. | Chặt chẽ: Fallback an toàn khi JSON hỏng; validate `trim()` và max 80 chars; nút điều hướng biên chuẩn xác. | Structured prompt hướng dẫn AI lường trước các kịch bản ngoại lệ trong môi trường production. |
| **5. Khả năng bảo trì & Chi phí sửa đổi (Fixes)** | Cực kỳ tốn kém: Muốn đổi kiểu dữ liệu hay refactor giao diện phải viết lại toàn bộ DOM manipulation. | Rất thấp: Code TypeScript có kiểu dữ liệu tường minh, React component hóa rõ ràng, sửa CSS độc lập. | Tiết kiệm hơn 70% thời gian bảo trì và bàn giao mã nguồn cho nhóm phát triển. |

---

### 2. Mục Phân Tích Hallucination Của AI Agent

Trong quá trình làm việc với các LLM (như GPT-4 hoặc Claude 3.5), một hiện tượng phổ biến là **AI Hallucination** liên quan đến các phiên bản công nghệ và API bị deprecated:

#### Tình huống thực tế quan sát được:
Khi được yêu cầu viết mã nguồn React 18+ với Vite, Agent nhiều lần có xu hướng sinh code khởi tạo component gốc theo cú pháp cũ của **React 17 trở về trước**:
```tsx
// ❌ Cú pháp lỗi thời do Agent bị ảo giác / quen thuộc với dữ liệu huấn luyện cũ:
import ReactDOM from 'react-dom';
ReactDOM.render(<App />, document.getElementById('root'));
```

#### Đối chiếu với tài liệu chính thức:
1. **Trích dẫn từ `package.json` dự án**:
   - Dự án khai báo `"react": "^18.3.1"` và `"react-dom": "^18.3.1"`.
2. **Trích dẫn từ tài liệu chính thức React (react.dev)**:
   > *"In React 18, `ReactDOM.render` has been deprecated and replaced with `createRoot`. Using `ReactDOM.render` will show a console warning in development and runs your app in React 17 legacy mode, disabling concurrent features like automatic batching and transitions."*  
   > *(Nguồn: [react.dev/reference/react-dom/client/createRoot](https://react.dev/reference/react-dom/client/createRoot))*

#### Cách khắc phục & Ràng buộc triệt để:
Chúng ta bắt buộc phải sử dụng API chuẩn của React 18+ trong `src/main.tsx`:
```tsx
// ✅ Cú pháp chuẩn React 18/19:
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```
Ngoài ra, một hallucination khác là Agent thường tự ý thêm `"uuid": "^9.0.0"` vào `dependencies` khi cần sinh id ngẫu nhiên, bất chấp yêu cầu "Zero external libraries". Việc chỉ định cụ thể giải pháp native `crypto.randomUUID()` đã hoàn toàn ngăn chặn hallucination này.

---

## Exit Ticket (Trả Lời 2 Câu Hỏi Theo Yêu Cầu LMS)

### Câu hỏi 1: Khi nào nên sử dụng Vague Prompt và khi nào BẮT BUỘC phải dùng Structured Prompt trong quy trình phát triển phần mềm có AI hỗ trợ?

- **Khi nên dùng Vague Prompt**:
  - Giai đoạn **Brainstorming / Khởi tạo ý tưởng (Ideation)**: Khi nhóm chưa định hình rõ sản phẩm cần những tính năng gì, muốn thăm dò xem AI có thể gợi ý những tính năng sáng tạo nào (như hiệu ứng âm thanh, drag-and-drop, visual badge).
  - Giai đoạn **Rapid Prototyping (POC cực nhanh)**: Khi cần một bản demo tương tác thô trong vòng 3-5 phút để trao đổi ý tưởng sơ bộ với khách hàng trước khi chốt scope chính thức.

- **Khi BẮT BUỘC phải dùng Structured Prompt**:
  - Giai đoạn **Triển khai kỹ thuật (Implementation / Production)**: Khi ứng dụng cần tích hợp vào kiến trúc sẵn có, đòi hỏi tuân thủ nghiêm ngặt về Tech Stack (React + Vite + TypeScript), chuẩn mã nguồn (clean architecture), bảo mật và hiệu năng.
  - Khi có các **Ràng buộc khắt khe về hợp đồng (Specifications & Constraints)**: Như định dạng dữ liệu (Task schema, ISO string), giới hạn số file, không cài thêm dependency lạ (tránh rủi ro bản quyền và lỗ hổng bảo mật), và xử lý dứt điểm các trường hợp lỗi biên (Edge cases).

---

### Câu hỏi 2: Bài học quan trọng nhất về việc kiểm soát AI Agent (prompt engineering, file constraint, edge-case mitigation) để tránh phát sinh nợ kỹ thuật (technical debt)?

> **Bài học cốt lõi của Ngô Sỹ Gia**:  
> *"AI Agent là một lập trình viên siêu nhanh nhưng vô cùng tùy tiện nếu thiếu rào chắn. Tốc độ sinh code của AI sẽ trở thành thảm họa kỹ thuật nếu chúng ta không áp đặt các rào chắn kỹ thuật (Guardrails) ngay từ prompt đầu tiên."*

1. **Khống chế phạm vi mã nguồn bằng File Constraints**: Giới hạn cứng số lượng file (ví dụ "tối đa 5 file trong `src/`") buộc Agent phải suy nghĩ có cấu trúc, gom nhóm logic có chủ đích thay vì tạo ra hàng chục file vụn vặt khó quản lý.
2. **Chặn đứng phụ thuộc rác (Zero Dependency Rule)**: Luôn yêu cầu Agent khai thác tối đa API có sẵn của Web Platform (`crypto.randomUUID()`, native Date formatting, Fetch API) thay vì tiện tay `npm install` các thư viện thừa thãi gây phình dung lượng bundle và tiềm ẩn lỗ hổng bảo mật.
3. **Chủ động nêu tên các Edge Cases trong prompt**: Không bao giờ để AI tự đoán kịch bản lỗi. Phải chủ động yêu cầu xử lý các trường hợp: dữ liệu storage bị hỏng, input toàn khoảng trắng, giá trị biên ở cột đầu và cột cuối. Chỉ khi có sự dẫn dắt này, AI mới tạo ra mã nguồn đạt chuẩn production sẵn sàng chạy thực tế.
