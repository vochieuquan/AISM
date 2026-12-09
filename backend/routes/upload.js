const express = require('express');
const router = express.Router();
const { upload, uploadToCloudinary, isConfigured } = require('../config/cloudinary');
const { protectAdmin } = require('../middleware/authMiddleware');

// @desc    Upload product image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protectAdmin, (req, res, next) => {
  if (!isConfigured) {
    return res.status(503).json({ success: false, message: 'Chưa cấu hình dịch vụ tải ảnh. Hãy cấu hình Cloudinary.' });
  }
  return upload.single('image')(req, res, next);
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn hình ảnh để tải lên!' });
    }

    // Upload buffer to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);

    res.json({
      success: true,
      url: result.secure_url,
      public_id: result.public_id
    });
  } catch (error) {
    console.error('Cloudinary upload failed:', error);
    res.status(502).json({ success: false, message: 'Không thể tải ảnh lên. Vui lòng thử lại.' });
  }
});

module.exports = router;
