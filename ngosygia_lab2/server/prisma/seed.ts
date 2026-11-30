import { prisma } from '../src/prisma';

async function seed() {
  await prisma.ticket.createMany({
    data: [
      {
        title: 'Fix lỗi crash khi submit form thanh toán đơn hàng',
        description: 'Tái hiện: Khi giỏ hàng có trên 2 sản phẩm và người dùng bấm Xác nhận mà không chọn phương thức vận chuyển thì trang trắng xóa.',
        category: 'BUG',
        status: 'OPEN',
        priority: 'HIGH',
        assignee: 'Ngô Sỹ Gia',
      },
      {
        title: 'Tích hợp đăng nhập nhanh qua Google OAuth',
        description: 'Thêm nút Sign in with Google trên màn hình đăng nhập, lấy email @fpt.edu.vn của sinh viên.',
        category: 'FEATURE',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        assignee: 'Ngô Sỹ Gia',
      },
      {
        title: 'Viết tài liệu Swagger OpenAPI đặc tả RESTful endpoints',
        description: 'Đặc tả đầy đủ 5 endpoints của Ticket (/api/tickets) phục vụ kết nối Frontend - Backend.',
        category: 'TASK',
        status: 'RESOLVED',
        priority: 'LOW',
        assignee: 'Võ Chiếu Quân',
      },
      {
        title: 'Tối ưu hóa thời gian tải bảng danh sách ticket',
        description: 'Áp dụng index cho trường status và category trong SQLite để tăng tốc độ truy vấn khi số lượng ticket vượt quá 500.',
        category: 'IMPROVEMENT',
        status: 'OPEN',
        priority: 'MEDIUM',
        assignee: 'Ngô Sỹ Gia',
      },
    ],
  });
  console.log('Seed completed successfully!');
  await prisma.$disconnect();
}

seed().catch(console.error);
