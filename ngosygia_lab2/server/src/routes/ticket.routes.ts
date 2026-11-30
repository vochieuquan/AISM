import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';
import { createTicketSchema, updateTicketSchema } from '../schemas/ticket.schema';

const router = Router();

// GET /api/tickets - Lấy danh sách tickets (hỗ trợ filter & search)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, category, priority, search } = req.query;

    const where: any = {};

    if (status && typeof status === 'string' && status !== 'ALL') {
      where.status = status;
    }

    if (category && typeof category === 'string' && category !== 'ALL') {
      where.category = category;
    }

    if (priority && typeof priority === 'string' && priority !== 'ALL') {
      where.priority = priority;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return res.status(500).json({ error: 'Lỗi server nội bộ khi lấy danh sách ticket' });
  }
});

// GET /api/tickets/:id - Lấy chi tiết ticket
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID ticket không hợp lệ' });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket không tồn tại' });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return res.status(500).json({ error: 'Lỗi server nội bộ khi lấy chi tiết ticket' });
  }
});

// POST /api/tickets - Tạo ticket mới
router.post('/', async (req: Request, res: Response) => {
  try {
    const parseResult = createTicketSchema.safeParse(req.body);

    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || 'Dữ liệu không hợp lệ';
      return res.status(400).json({ error: firstError });
    }

    const newTicket = await prisma.ticket.create({
      data: {
        title: parseResult.data.title,
        description: parseResult.data.description || null,
        category: parseResult.data.category,
        status: parseResult.data.status,
        priority: parseResult.data.priority,
        assignee: parseResult.data.assignee || null,
      },
    });

    return res.status(201).json(newTicket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    return res.status(500).json({ error: 'Lỗi server nội bộ khi tạo ticket' });
  }
});

// PUT /api/tickets/:id - Cập nhật ticket
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID ticket không hợp lệ' });
    }

    const existingTicket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!existingTicket) {
      return res.status(404).json({ error: 'Ticket không tồn tại' });
    }

    const parseResult = updateTicketSchema.safeParse(req.body);

    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]?.message || 'Dữ liệu không hợp lệ';
      return res.status(400).json({ error: firstError });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        ...(parseResult.data.title !== undefined && { title: parseResult.data.title }),
        ...(parseResult.data.description !== undefined && { description: parseResult.data.description }),
        ...(parseResult.data.category !== undefined && { category: parseResult.data.category }),
        ...(parseResult.data.status !== undefined && { status: parseResult.data.status }),
        ...(parseResult.data.priority !== undefined && { priority: parseResult.data.priority }),
        ...(parseResult.data.assignee !== undefined && { assignee: parseResult.data.assignee }),
      },
    });

    return res.status(200).json(updatedTicket);
  } catch (error) {
    console.error('Error updating ticket:', error);
    return res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật ticket' });
  }
});

// DELETE /api/tickets/:id - Xóa ticket
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID ticket không hợp lệ' });
    }

    const existingTicket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!existingTicket) {
      return res.status(404).json({ error: 'Ticket không tồn tại' });
    }

    await prisma.ticket.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Xóa ticket thành công', id });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    return res.status(500).json({ error: 'Lỗi server nội bộ khi xóa ticket' });
  }
});

export default router;
