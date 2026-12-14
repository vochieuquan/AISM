# Flower Shop

Website bán hoa gồm cửa hàng React/Vite, API Express/MongoDB và khu vực quản trị. Bản deploy dùng một dịch vụ Node: Express phục vụ API và bản build frontend trên cùng domain.

## Chạy ở máy cá nhân

Cần Node.js 20.19+ và MongoDB cục bộ hoặc MongoDB Atlas.

```powershell
Copy-Item backend/.env.example backend/.env
npm run setup
npm run dev
```

Điền `MONGODB_URI`, `JWT_SECRET`, `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `backend/.env` trước khi đăng nhập quản trị. Tạo secret cục bộ bằng `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`; mật khẩu quản trị cần tối thiểu 12 ký tự. Vite chạy tại `http://localhost:3000`, API tại `http://localhost:5000`.

## Deploy trên Render

Demo nhóm dùng frontend + backend chung một Render Web Service Free, database Atlas Free và Gemini key chỉ ở backend. Xem [hướng dẫn deploy demo](docs/RENDER_DEPLOY.md). Trang `/estimate` cho phép guest test, không cần đăng nhập.

1. Đưa repository lên GitHub và tạo Web Service mới trên Render, chọn Blueprint để Render đọc `render.yaml`.
2. Cấp `MONGODB_URI` trỏ tới MongoDB Atlas. Cho phép kết nối từ Render trong Network Access của Atlas.
3. Điền `ADMIN_USERNAME` và `ADMIN_PASSWORD` khi Render yêu cầu. Render tự tạo `JWT_SECRET` an toàn.
4. Deploy. Render chạy `npm run setup && npm run build`, sau đó `npm start`. `/api/health` là health check. Blueprint chọn compute miễn phí để thử nghiệm; dịch vụ có thể ngủ khi không có lượt truy cập và cần khởi động lại ở lượt truy cập sau. Có thể đổi compute plan trong Render nếu cần phục vụ liên tục.

Ứng dụng thêm danh mục mẫu khi kết nối lần đầu với cơ sở dữ liệu chưa có sản phẩm. Môi trường production bắt buộc có `ADMIN_USERNAME` và `ADMIN_PASSWORD`; ứng dụng tạo tài khoản đầu tiên hoặc đồng bộ thông tin đăng nhập đã cấu hình vào tài khoản admin hiện có. Cách này cũng giúp thay mật khẩu mặc định cũ khi chuyển bản đang chạy. Không có tài khoản mặc định. Seed thủ công cũng không xóa dữ liệu hiện có:

```powershell
npm run seed --prefix backend
```

## Cấu hình môi trường

| Biến | Bắt buộc | Dùng cho |
| --- | --- | --- |
| `MONGODB_URI` | Có khi deploy | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | Có khi deploy, ít nhất 32 ký tự | Ký phiên đăng nhập quản trị |
| `ADMIN_USERNAME` | Có khi deploy | Tên tài khoản quản trị |
| `ADMIN_PASSWORD` | Có khi deploy, ít nhất 12 ký tự | Mật khẩu quản trị |
| `DEMO_LOGIN_ENABLED` | Không, mặc định `false` | Bật nút chọn tài khoản demo khi cấu hình `admin` / `Admin123@` |
| `PORT` | Không | Cổng HTTP; mặc định 5000 |
| `FRONTEND_URL` | Không | Cho phép CORS nếu frontend ở domain khác; nhiều domain phân tách bằng dấu phẩy |
| `VITE_API_URL` | Không | Đặt trong `frontend/.env` lúc build nếu frontend dùng API ở domain riêng |
| `GEMINI_API_KEY` | Không | Bật nhận diện ảnh bó hoa qua Google Gemini; chỉ cấu hình ở máy chủ |
| `GEMINI_MODEL` | Không | Model phân tích ảnh; mặc định `gemini-3.5-flash-lite` |
| `CLOUDINARY_CLOUD_NAME` | Không | Bật tải ảnh sản phẩm lên Cloudinary |
| `CLOUDINARY_API_KEY` | Không | Bật tải ảnh sản phẩm lên Cloudinary |
| `CLOUDINARY_API_SECRET` | Không | Bật tải ảnh sản phẩm lên Cloudinary |

Khi thiếu thông tin Cloudinary, cửa hàng vẫn hoạt động và admin có thể nhập URL HTTPS cho ảnh sản phẩm. Không commit file `.env` hoặc đưa bí mật vào biến `VITE_*`.

## Tài khoản demo

Trên môi trường chỉ dùng để thử nghiệm, đặt `DEMO_LOGIN_ENABLED=true`, `ADMIN_USERNAME=admin` và `ADMIN_PASSWORD=Admin123@`. Backend đồng bộ tài khoản khi khởi động; trang `/admin/login` hiện nút **Chọn Admin demo** để điền sẵn tài khoản. Đây là thông tin công khai có toàn quyền quản trị dữ liệu demo. Hệ thống hiện chỉ có admin và guest; guest có thể thử AI tại `/estimate` mà không cần đăng nhập.

Tính năng mặc định tắt và không bao giờ công khai mật khẩu admin riêng do người dùng cấu hình. Khi tắt demo, đồng thời đổi `ADMIN_PASSWORD` sang mật khẩu riêng ít nhất 12 ký tự rồi deploy lại. Khóa Gemini và mật khẩu database không được hiển thị trong trang demo.

## Các luồng MVP

- Duyệt, tìm kiếm, lọc danh mục và sắp xếp hoa; xem giá thường/khuyến mãi và tình trạng hàng.
- Lưu giỏ hàng trên trình duyệt, gửi thông tin giao hàng và tạo đơn. Máy chủ tự xác nhận sản phẩm, tồn kho, số lượng và giá trước khi lưu.
- Gửi đơn qua Zalo sau khi tạo đơn để cửa hàng xác nhận.
- Đăng nhập admin, quản lý sản phẩm, tải ảnh, xem đơn và cập nhật trạng thái.
- Tải ảnh tại `/estimate` để AI nhận diện từng loại hoa và ước tính giá theo bảng giá; admin quản lý khoảng giá từng bông trong tab **Bảng giá hoa**.
- Health check và SPA fallback cho các URL như `/product/:id` và `/admin`.

## API chính

- `GET /api/health`
- `GET /api/products`, `GET /api/products/:id`
- `POST /api/orders`
- `POST /api/flower-estimates/analyze` (ảnh JPG, PNG hoặc WEBP, tối đa 5 MB)
- `POST /api/auth/login`, `GET /api/auth/me`
- Các thao tác quản lý sản phẩm, đơn hàng, bảng giá hoa và upload yêu cầu JWT admin.

Khoảng giá được quản lý riêng theo tên hoa và giá thấp/cao trên mỗi bông. Mức tổng tham khảo cộng thêm công thiết kế 15% (đơn giản), 20% (tiêu chuẩn) hoặc 25% (cầu kỳ); hoa chưa có giá được liệt kê rõ và không tính vào tổng. Cần cấu hình `GEMINI_API_KEY` trên backend để bật phân tích ảnh; không đưa khóa này vào biến `VITE_*`.

## Chạy AI và chia sẻ cho thành viên

Mỗi thành viên lấy source từ nhánh `develop` và làm theo [hướng dẫn thiết lập AI](docs/AI_SETUP.md). Chia sẻ source và `backend/.env.example`; không gửi `.env` thật hoặc API key qua Git. Mỗi người có thể dùng khóa Gemini riêng, hoặc dùng chung backend đã deploy để frontend không cần giữ khóa.

Kiểm thử backend không gọi API thật, không cần khóa hoặc MongoDB:

```powershell
npm test --prefix backend
```
