const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const {
  createOrder,
  getOrders,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { protectAdmin } = require('../middleware/authMiddleware');

const createOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Bạn đã gửi nhiều đơn trong thời gian ngắn. Vui lòng thử lại sau.' },
});

router.route('/')
  .post(createOrderLimiter, createOrder)
  .get(protectAdmin, getOrders);

router.route('/:id/status')
  .put(protectAdmin, updateOrderStatus);

router.route('/:id')
  .delete(protectAdmin, deleteOrder);

module.exports = router;
