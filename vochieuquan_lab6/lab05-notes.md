# Lab 05 – Extending Your Agent: Commands, Subagents & MCP

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)

## 1. Part A – Việc lặp lại đã chọn
1. Vòng lặp chạy test, đọc lỗi và sửa code nguồn (`/test-and-fix`).
2. Review diff trước khi mở PR (`code-reviewer` subagent).

## 2. Part B, C, D – Automations đã cài đặt
- `.claude/commands/test-and-fix.md`
- `.claude/agents/code-reviewer.md`
- `.mcp.json` (Playwright MCP ở project scope)
- Tài liệu chi tiết 5 phần (Goal, Design, How to run, Before vs. after, Safety) tại `docs/automations.md`.

## 3. Feature 4 (US-04) – Automations used
- Sử dụng `/test-and-fix` để kiểm tra và sửa lỗi filter/search cho US-04.
- Sử dụng `@agent-code-reviewer` để soát diff trước khi mở PR (bắt được 1 lỗi MED về thiếu trim query string).

## 4. Exit Ticket
- **Rủi ro khi cấp thêm tool cho agent:** Cấp quyền `Bash` không giới hạn có thể khiến agent chạy lệnh phá hủy (như `rm -rf` hoặc push thẳng lên `main`), hoặc MCP đọc nội dung web có thể bị prompt injection.
- **Cách giới hạn:** Áp dụng nguyên tắc least privilege — chỉ cấp danh sách `tools` tối thiểu (ví dụ `code-reviewer` không có `Edit`/`Write`), chỉ pre-approve `Bash(npm test *)`, và giữ branch protection trên `main`.
