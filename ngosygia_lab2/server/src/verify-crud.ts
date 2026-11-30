import app from './index';
import { prisma } from './prisma';
import http from 'http';

async function runVerification() {
  console.log('=== BẮT ĐẦU KIỂM THỬ THỰC TẾ 5 THAO TÁC CRUD ===\n');
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(3001, resolve));

  const BASE_URL = 'http://localhost:3001/api/tickets';

  try {
    // 1. CREATE Ticket
    console.log('1. Kiểm thử POST /api/tickets (Tạo Ticket hợp lệ):');
    const createRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Fix lỗi crash khi thanh toán đơn hàng',
        description: 'Tái hiện: Nhấn thanh toán khi giỏ hàng có 2 sản phẩm thì bị crash',
        category: 'BUG',
        priority: 'HIGH',
        status: 'OPEN',
        assignee: 'Ngô Sỹ Gia',
      }),
    });
    const createdData = await createRes.json();
    console.log(`- Status: ${createRes.status}`);
    console.log(`- Response:`, JSON.stringify(createdData, null, 2));
    if (createRes.status !== 201 || !createdData.id) throw new Error('Failed to create ticket');
    const ticketId = createdData.id;

    // 2. VALIDATION: Title empty or < 3 chars
    console.log('\n2. Kiểm thử POST /api/tickets với Tiêu đề rỗng (Kiểm tra Zod Validation & format lỗi):');
    const invalidRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '  ',
        category: 'BUG',
      }),
    });
    const invalidData = await invalidRes.json();
    console.log(`- Status: ${invalidRes.status}`);
    console.log(`- Error Response:`, JSON.stringify(invalidData, null, 2));
    if (invalidRes.status !== 400 || !invalidData.error) throw new Error('Validation failed to catch empty title');

    // 3. READ: GET all and GET by id
    console.log(`\n3. Kiểm thử GET /api/tickets và GET /api/tickets/${ticketId}:`);
    const listRes = await fetch(BASE_URL);
    const listData = await listRes.json();
    console.log(`- GET /api/tickets status: ${listRes.status}, count: ${listData.length}`);

    const getRes = await fetch(`${BASE_URL}/${ticketId}`);
    const getData = await getRes.json();
    console.log(`- GET /api/tickets/${ticketId} status: ${getRes.status}, title: "${getData.title}"`);
    if (getRes.status !== 200 || getData.id !== ticketId) throw new Error('Failed to get ticket by ID');

    // 4. UPDATE: PUT /api/tickets/:id
    console.log(`\n4. Kiểm thử PUT /api/tickets/${ticketId} (Chuyển trạng thái sang IN_PROGRESS):`);
    const updateRes = await fetch(`${BASE_URL}/${ticketId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'IN_PROGRESS',
        description: 'Đã nhận task và đang sửa mã nguồn',
      }),
    });
    const updatedData = await updateRes.json();
    console.log(`- Status: ${updateRes.status}`);
    console.log(`- New Status: ${updatedData.status}, UpdatedAt: ${updatedData.updatedAt}`);
    if (updateRes.status !== 200 || updatedData.status !== 'IN_PROGRESS') throw new Error('Failed to update ticket');

    // 5. DELETE: DELETE /api/tickets/:id
    console.log(`\n5. Kiểm thử DELETE /api/tickets/${ticketId}:`);
    const deleteRes = await fetch(`${BASE_URL}/${ticketId}`, { method: 'DELETE' });
    const deleteData = await deleteRes.json();
    console.log(`- Status: ${deleteRes.status}`);
    console.log(`- Response:`, JSON.stringify(deleteData, null, 2));
    if (deleteRes.status !== 200) throw new Error('Failed to delete ticket');

    // 6. Verify 404 after delete
    console.log(`\n6. Xác nhận GET /api/tickets/${ticketId} trả về 404 Not Found:`);
    const verify404 = await fetch(`${BASE_URL}/${ticketId}`);
    const verify404Data = await verify404.json();
    console.log(`- Status: ${verify404.status}`);
    console.log(`- Response:`, JSON.stringify(verify404Data, null, 2));
    if (verify404.status !== 404) throw new Error('Deleted ticket still accessible');

    console.log('\n🎉 TẤT CẢ 5 THAO TÁC CRUD ĐỀU VƯỢT QUA KIỂM THỬ THỰC TẾ 100%!');
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runVerification().catch((err) => {
  console.error('Lỗi kiểm thử:', err);
  process.exit(1);
});
