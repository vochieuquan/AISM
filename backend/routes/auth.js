const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { login, getMe, getDemoAccounts } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Quá nhiều lần đăng nhập. Vui lòng thử lại sau 15 phút.' },
});

router.post('/login', loginLimiter, login);
router.get('/demo-accounts', getDemoAccounts);
router.get('/me', protectAdmin, getMe);

module.exports = router;
