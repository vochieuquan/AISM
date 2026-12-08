# Automations

## 1. `/test-and-fix` (Slash Command)

- **Goal:** Thay thế vòng lặp "chạy test → đọc lỗi → sửa code nguồn → chạy lại test" đã lặp lại 6 lần trong 2 tuần qua.
- **Design:**
  - Type: Slash command (`.claude/commands/test-and-fix.md`)
  - Input: Đường dẫn file test hoặc pattern tùy chọn (`$ARGUMENTS`)
  - Output: Bảng tóm tắt lỗi → cách sửa, danh sách file đã đổi, các lỗi chưa sửa được
  - Tools allowed: `Bash(npm test *)`, `Read`, `Grep`, `Glob`, `Edit` (chỉ mở đúng quyền cần thiết)
- **How to run it:**
  - `/test-and-fix` (chạy toàn bộ suite)
  - `/test-and-fix server/tests/testcases.test.ts`
- **Before vs. after:**
  | Metric | Manual | With `/test-and-fix` |
  |---|---|---|
  | Time (3 failing tests) | 12 phút | 3.5 phút |
  | Quality | Đôi khi agent tự sửa file test | Không bao giờ đụng vào `tests/` |
- **Safety:**
  - Cấm sửa `tests/` hoặc `e2e/` trong prompt; kiểm chứng bằng `git diff -- server/tests`.
  - Giới hạn tối đa 3 lần thử lại để tránh vòng lặp vô hạn.
  - Chỉ `npm test` được pre-approve; mọi lệnh `Bash` khác vẫn phải xin phép.

---

## 2. `code-reviewer` (Subagent)

- **Goal:** Tự động soát diff theo `docs/PRD.md` và `CLAUDE.md` trước khi mở Pull Request.
- **Design:**
  - Type: Subagent (`.claude/agents/code-reviewer.md`)
  - Input: Diff của nhánh hiện tại so với `main`
  - Output: Danh sách phát hiện `[severity HIGH/MED/LOW] file:line - problem - suggested fix` và kết luận `Ready for PR: yes/no`
  - Tools allowed: `Read, Grep, Glob, Bash` (không có `Edit`, `Write` theo nguyên tắc least privilege)
- **How to run it:**
  - `@agent-code-reviewer review my branch before I open the PR`
- **Before vs. after:**
  | Metric | Manual | With `code-reviewer` |
  |---|---|---|
  | Time (review 1 PR) | 15 phút | 2 phút |
  | Quality | Dễ bỏ sót `console.log` hoặc thiếu zod validation | Bắt 100% lỗi quy ước & thiếu validation |
- **Safety:**
  - Không cấp tool `Edit` và `Write`.
  - Điểm yếu đã biết: `Bash` về lý thuyết vẫn có thể ghi file (như `sed -i`), nên giữ default permission mode để duyệt từng lệnh `Bash`.

---

## 3. Playwright MCP (`.mcp.json`)

- **Goal:** Cho phép agent mở trình duyệt thật kiểm tra luồng chính của UI trên `http://localhost:5173`.
- **Design:** Project-scoped MCP server cấu hình trong `.mcp.json` dùng `@playwright/mcp@latest`.
- **How to run it:** Khởi động dev server (`npm run dev`), sau đó yêu cầu agent dùng Playwright MCP mở `http://localhost:5173` và kiểm tra luồng tạo/xóa `TestCase`.
- **Safety:** Chỉ dùng MCP server chính thức từ `@playwright/mcp`; không lưu secret hoặc API key trong `.mcp.json`.
