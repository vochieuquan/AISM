# Thiết lập nhận diện bó hoa bằng Gemini

## Thành viên cần nhận những gì?

Lấy toàn bộ source trên nhánh `develop`, gồm `backend/.env.example`, tài liệu này và các lockfile. Không cần gửi từng file code hoặc `node_modules`. Không chia sẻ `.env` thật qua Git hoặc chat công khai. Người chạy backend tạo API key riêng tại https://aistudio.google.com/apikey; người chỉ chạy frontend có thể kết nối backend chung.

## Chạy tại máy cá nhân

Cần Node.js 20.19+ (khuyến nghị Node 22 LTS), npm và MongoDB local hoặc Atlas. Trong thư mục gốc repository:

```powershell
git switch develop
git pull origin develop
Copy-Item backend/.env.example backend/.env
npm run setup
```

Chỉ sao chép `.env.example` nếu chưa có `.env`, tránh ghi đè cấu hình hiện tại. Điền các biến sau trong `backend/.env`:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/flower_shop
JWT_SECRET=thay_bang_chuoi_ngau_nhien_it_nhat_32_ky_tu
ADMIN_USERNAME=admin
ADMIN_PASSWORD=thay_bang_mat_khau_rieng_it_nhat_12_ky_tu
GEMINI_API_KEY=thay_bang_khoa_gemini_cua_ban
GEMINI_MODEL=gemini-3.5-flash-lite
```

Tạo JWT secret bằng `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Bật MongoDB hoặc điền URI Atlas hợp lệ, sau đó chạy `npm run dev` ở thư mục gốc. Backend đọc `backend/.env` khi chạy qua npm scripts của repository. Khởi động lại backend mỗi khi đổi `.env`.

1. Mở http://localhost:3000/admin/login và đăng nhập bằng tài khoản đã cấu hình.
2. Vào tab **Bảng giá hoa**, thêm loại hoa và giá thấp/cao theo từng bông. Ví dụ `Hoa hồng`: 10.000–15.000 đồng/bông; đây chỉ là dữ liệu thử, cửa hàng cần tự đặt giá thực tế.
3. Mở http://localhost:3000/estimate, chọn ảnh một bó hoa rõ nét (JPG/PNG/WEBP, tối đa 5 MB) và bấm **Phân tích và ước tính**.
4. Kiểm tra loại hoa, số bông, khoảng giá và các loại chưa có giá. AI chỉ ước lượng; cửa hàng xác nhận giá cuối cùng.

Không cần seed hoặc migration riêng cho Gemini. Bảng giá nằm trong MongoDB, không nằm trong API key hoặc source: nếu mỗi người có database riêng thì phải tự nhập bảng giá; nếu dùng chung database thử nghiệm thì các thay đổi sẽ ảnh hưởng cả nhóm.

## Dùng backend chung / Render

- Người quản lý backend cấu hình `GEMINI_API_KEY` trong Environment của Render, đặt `GEMINI_MODEL=gemini-3.5-flash-lite`, cùng các biến MongoDB và tài khoản admin trong README. Không tải `.env` lên GitHub.
- `render.yaml` chứa tên biến, không chứa khóa. Sau khi thay biến môi trường, khởi động lại hoặc redeploy dịch vụ.
- Thành viên chỉ chạy frontend đặt `VITE_API_URL=https://dia-chi-backend` trong `frontend/.env.local`, chạy `npm ci --prefix frontend` rồi `npm run dev --prefix frontend`.
- Backend cần thêm origin frontend vào `FRONTEND_URL`, ví dụ `http://localhost:3000`. Nếu Express phục vụ cả frontend đã build trên cùng domain thì không cần cấu hình CORS riêng.

## Hạn mức và dữ liệu

Gemini có free tier tùy model/tài khoản, không phải miễn phí không giới hạn. Kiểm tra quota trong https://aistudio.google.com/rate-limit và bảng giá https://ai.google.dev/gemini-api/docs/pricing. Không tự động chuyển sang model trả phí khi hết quota. Ứng dụng giới hạn 8 lượt phân tích/15 phút/IP trên mỗi tiến trình; đây không phải hạn mức tổng cho project Google.

Gói miễn phí có thể dùng nội dung để cải thiện sản phẩm. Chỉ dùng ảnh hoa không chứa dữ liệu cá nhân. Backend gửi ảnh trực tiếp cho Gemini để phân tích, không lưu ảnh vào đơn hàng hoặc Cloudinary trong luồng này.

## Xử lý lỗi

| Hiện tượng | Cần kiểm tra |
| --- | --- |
| Chưa cấu hình API key | `GEMINI_API_KEY` trong `backend/.env`, rồi khởi động lại backend |
| AI hết hạn mức | Xem Rate Limit; đợi quota được cấp lại, không bấm gọi liên tục |
| Không thể phân tích | Khóa bị thu hồi/sai quyền, model chưa hỗ trợ tài khoản, mạng hoặc Google tạm lỗi; xem mã HTTP trong log backend |
| Không kết nối MongoDB | MongoDB local đã bật, URI và Atlas Network Access đã đúng |
| Có loại hoa nhưng chưa có giá | Admin bổ sung tên và khoảng giá trong Bảng giá hoa |
| Không phải bó hoa / không nhận diện được | Thử ảnh rõ một bó hoa, tránh ảnh nhiều bó hoặc bị che khuất |

Kiểm tra bằng `npm test --prefix backend`, `npm run build` và `npm run lint --prefix frontend`. Kiểm thử tự động dùng phản hồi Gemini giả lập, không tiêu tốn quota; vẫn cần thử ảnh thật để đánh giá nhận diện.

## Quy trình Git

Nhánh tính năng tạo từ `develop`, PR vào `develop`, một thành viên review trước khi merge. Bản ổn định đi qua PR `develop` → `project`. Giữ khóa trong `.env` và đảm bảo `git check-ignore backend/.env` trả về đường dẫn này trước khi commit.
