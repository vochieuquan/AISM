# AISM - AI-assisted Software Development / Management

Kho lưu trữ bài tập và đồ án môn học AI-Assisted Software Development (AISD).

## Danh sách thành viên & Nhánh cá nhân

Dự án được phân chia thành các nhánh làm việc độc lập cho từng thành viên:

| Thành viên | MSSV / Vai trò | Nhánh GitHub (Branch) | Đường dẫn bài làm |
| :--- | :--- | :--- | :--- |
| **Võ Chiếu Quân** | Product / Tech Lead | [`vochieuquan`](https://github.com/vochieuquan/AISM/tree/vochieuquan) | [`vochieuquan_lab1/`](./vochieuquan_lab1) |
| **Ngô Sỹ Gia** | QA / Reviewer | [`ngosygia`](https://github.com/vochieuquan/AISM/tree/ngosygia) | [`ngosygia_lab1/`](./ngosygia_lab1) |

---

## Hướng dẫn chuyển đổi nhánh (Checkout Branch)

Để xem và làm việc với mã nguồn của từng cá nhân:

```bash
# Chuyển sang nhánh của Võ Chiếu Quân
git checkout vochieuquan

# Chuyển sang nhánh của Ngô Sỹ Gia
git checkout ngosygia

# Quay về nhánh main
git checkout main
```

---

## Cấu trúc bài nộp Lab 01 (Trên từng nhánh)

Mỗi nhánh cá nhân bao gồm:
1. `lab01-notes.md`: Báo cáo chi tiết quá trình thử nghiệm Vague Prompt, Structured Prompt, bảng so sánh 5 tiêu chí, bắt lỗi Hallucination có đối chiếu và trả lời Exit Ticket.
2. `team-board-vague/`: Ứng dụng Team Task Board sinh từ prompt mơ hồ, quan sát các tính năng tự phát sinh ngoài mong đợi.
3. `team-board-structured/`: Ứng dụng Team Task Board chuẩn React + Vite + TypeScript, tuân thủ đúng 5 files trong `src/`, xử lý đầy đủ các trường hợp biên.
4. `docs/problem-statement.md`: Milestone M0 xác định bài toán nhóm, đối tượng người dùng và nỗi đau thực tế.
