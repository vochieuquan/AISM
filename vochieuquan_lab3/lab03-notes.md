# Lab 03 – Working with an Agent: Plan → Build → Verify

- **Sinh viên:** Võ Chiếu Quân
- **Môn học:** AI-Assisted Software Development (AISD)
- **Nhánh thực hiện:** `feat/us-02-priority-filter`

## 1. Part A – Plan First (`docs/notes/us-02.md`)
- Sử dụng **Plan Mode** (`Shift + Tab`) để thống nhất kế hoạch 4 bước nhỏ cho **US-02 (Priority Levels & Filtering)** trước khi agent sửa bất kỳ dòng code nào.
- Đã loại bỏ đề xuất cài thêm `lodash` và refactor ngoài phạm vi.

## 2. Part B – Build in Small Steps
- Thực hiện từng bước một, kiểm tra `git diff` sau mỗi bước và commit riêng.
- Sử dụng `git add -A` để đảm bảo không sót file mới.

## 3. Part C – Verify & Review
| AC | Cách kiểm tra | Kết quả |
|----|---------------|---------|
| AC1: Tạo TestCase với priority `CRITICAL` | Tạo mới trên UI, chọn `CRITICAL`, F5 | Đạt |
| AC2: Lọc theo `HIGH` | Chọn filter `HIGH`, chỉ hiện TestCase `HIGH` | Đạt |
| AC3: Filter rỗng | Chọn `All Priorities` (`""`), hiện toàn bộ danh sách | Đạt |

- Đã cài đặt `.github/pull_request_template.md` cho repo.

## 4. Part D – AI Engineering Log & CLAUDE.md
- Đã tạo nhật ký tại `logs/vochieuquan.md`.
- Đã cập nhật thêm quy tắc mới vào `CLAUDE.md`.

## 5. Exit Ticket
```diff
+ import _ from "lodash";
```
**Lý do từ chối:** Chỉ cần lọc danh sách đơn giản bằng `Array.filter` và query param trên Express, không cần thêm thư viện 70 KB làm nặng bundle.
