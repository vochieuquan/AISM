const express = require('express');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const { analyzeFlowerImage } = require('../controllers/flowerEstimateController');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error('Chỉ nhận ảnh JPG, PNG hoặc WEBP.');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});
const analyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Bạn đã phân tích nhiều ảnh trong thời gian ngắn. Vui lòng thử lại sau.' },
});

router.post('/analyze', analyzeLimiter, upload.single('image'), analyzeFlowerImage);

module.exports = router;
