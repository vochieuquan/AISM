# Demo chung miễn phí trên Render

## Thành phần và quyền truy cập

Một Render Web Service Free chạy Express và phục vụ frontend React đã build trên cùng domain. MongoDB nằm ở Atlas Free (M0), không chạy MongoDB portable trên Render. Khóa Gemini chỉ đặt ở backend trên Render; thành viên test không cần tài khoản Gemini, database hoặc cài project.

- `/estimate`: guest, không yêu cầu đăng nhập.
- `POST /api/flower-estimates/analyze`: guest, giới hạn 8 lượt/15 phút/IP, ảnh tối đa 5 MB.
- `/admin/login`: admin đăng nhập bằng tài khoản chủ dự án cấu hình.
- Quản lý bảng giá, sản phẩm và đơn hàng: yêu cầu JWT admin.
- Dự án chưa có chức năng đăng ký/đăng nhập cho khách hàng riêng.

Để nhóm chọn nhanh tài khoản quản trị trên bản demo: thêm `DEMO_LOGIN_ENABLED=true`, đặt `ADMIN_USERNAME=admin` và `ADMIN_PASSWORD=Admin123@` trong Environment rồi deploy. Trang login hiện nút **Chọn Admin demo**. Chỉ bật với dữ liệu thử nghiệm vì tài khoản này được hiển thị công khai và có quyền sửa/xóa dữ liệu. Khi chuyển sang sử dụng riêng, tắt demo và đổi mật khẩu admin sang chuỗi ít nhất 12 ký tự trong cùng lần cập nhật.

## 1. Tạo database Atlas Free

1. Đăng nhập https://cloud.mongodb.com, tạo hoặc chọn project `AISM`.
2. Tạo cluster **Free / M0**, ưu tiên Singapore nếu có. Không chọn Flex hoặc Dedicated trả phí.
3. Tạo database user riêng cho app, cấp quyền `readWrite` trên database `flower_shop`. Đây là tài khoản database, khác với tài khoản website admin và tài khoản Atlas.
4. Trong Connect → Drivers, sao chép URI và điền database `flower_shop`, mật khẩu database user. Mật khẩu có ký tự đặc biệt cần được URL-encode; không đưa URI có mật khẩu vào Git hoặc chat công khai.
5. Cho phép các dải IP outbound của Render service trong Atlas Network Access. Có thể lấy từ mục Connect → Outbound trên Render sau khi tạo service. Không cần cho phép toàn bộ Internet nếu đã có các dải IP này.

Database cloud là database riêng, không tự sao chép đơn hàng hoặc dữ liệu từ MongoDB local. Ứng dụng thêm sản phẩm khởi tạo khi database mới chưa có sản phẩm. Cấu hình demo Render nạp các loại hoa mẫu chưa có trước khi khởi động; giá mẫu cần được admin thay bằng giá thực tế nếu dùng bán hàng.

## 2. Tạo Web Service trên Render

`render.yaml` ở nhánh `project` là cấu hình chuẩn cho demo. Có thể chọn New → Blueprint và dùng repository https://github.com/vochieuquan/AISM với nhánh `project`. Nhánh `develop` dành cho tích hợp; phát hành qua PR vào `project` trước khi deploy.

Nếu tạo Web Service thủ công, cấu hình:

| Thuộc tính | Giá trị |
| --- | --- |
| Name | `aism-project-demo` hoặc tên còn trống |
| Repository | `https://github.com/vochieuquan/AISM` |
| Branch | `project` |
| Runtime | Node |
| Region | Singapore |
| Root Directory | Để trống, dùng thư mục gốc repository |
| Build Command | `npm run setup && npm run build` |
| Start Command | `npm run seed:prices --prefix backend && npm start` |
| Health Check Path | `/api/health` |
| Instance Type | **Free** |

Các biến Environment:

| Biến | Giá trị |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | URI Atlas trỏ đến database `flower_shop` |
| `JWT_SECRET` | Chuỗi ngẫu nhiên ít nhất 32 ký tự; Blueprint tự tạo |
| `ADMIN_USERNAME` | Tên tài khoản quản trị demo |
| `ADMIN_PASSWORD` | Mật khẩu riêng ít nhất 12 ký tự |
| `GEMINI_API_KEY` | Khóa Gemini dùng chung cho backend |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |

Không cần `VITE_API_URL` hoặc `FRONTEND_URL` vì FE và BE cùng domain. Không đặt khóa trong biến `VITE_*`. Không cần upload file `.env` lên GitHub hoặc Render. Render tự cấp `PORT`. Cloudinary không bắt buộc để quét AI; ảnh quét được gửi trực tiếp đến Gemini.

## 3. Kiểm tra trước khi gửi link

1. Chờ service báo Live, truy cập `https://<ten-service>.onrender.com/api/health`: cần `success: true`.
2. Mở `/estimate` trong cửa sổ chưa đăng nhập và quét ảnh hoa: cần hiển thị loại hoa và khoảng giá.
3. Thử ảnh không phải hoa để kiểm tra phản hồi từ chối.
4. Đăng nhập admin và kiểm tra bảng giá mẫu nếu kết quả báo chưa có giá.
5. Chỉ gửi link `/estimate` cho hai thành viên; không cần gửi khóa Gemini hoặc mật khẩu admin.

## Giới hạn miễn phí

Render Free có thể ngủ sau 15 phút không có truy cập; lần mở tiếp theo có thể chờ khoảng một phút. Không lưu database hoặc ảnh cần giữ lâu trong filesystem Render vì dữ liệu local có thể mất khi restart/redeploy. Quota giờ chạy, bandwidth, build và quota Gemini vẫn áp dụng. Dùng để demo nhóm, không đảm bảo luôn hoạt động như dịch vụ production trả phí.

Tham khảo: https://render.com/docs/free, https://render.com/docs/deploy-node-express-app, https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/.
