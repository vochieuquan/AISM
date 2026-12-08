# Lab 06 – UI Options Comparison (v0 / Bolt)

## Option A – Compact List
- Bố cục dạng bảng danh sách, thanh lọc ở trên cùng, nút `New Test Case` ở góc phải.
- Ưu điểm: Dễ quét nhiều dòng trên desktop.
- Nhược điểm: Trên màn hình 375 px bị tràn ngang nếu nhiều cột.

## Option B – Responsive Card Grid (Chosen)
- Bố cục lưới thẻ (card grid), mỗi thẻ hiển thị `title`, badge `priority` và `status`, cùng nút `Edit` / `Delete` rõ ràng.
- Ưu điểm: Hoạt động mượt trên 375 px không có thanh cuộn ngang, dễ bấm bằng bàn phím.

## Scoring Matrix (1–3 điểm)
| Tiêu chí (từ PRD) | Option A | Option B |
|---|---|---|
| Người dùng hoàn thành luồng chính ít thao tác nhất | 2 | 3 |
| Thông tin quan trọng nhìn thấy ngay | 2 | 3 |
| Dùng tốt trên điện thoại 375 px | 1 | 3 |
| Dễ ghép vào codebase hiện có | 3 | 3 |
| **Tổng** | **8** | **12** |

**Quyết định:** Chọn **Option B (Card Grid)** kết hợp thanh lọc từ **Option A**.
