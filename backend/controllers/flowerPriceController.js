const mongoose = require('mongoose');
const FlowerPrice = require('../models/FlowerPrice');
const { normalizeFlowerName } = require('../models/FlowerPrice');

const invalidId = (res) => res.status(400).json({ success: false, message: 'Mã loại hoa không hợp lệ.' });

const getFlowerPrices = async (req, res) => {
  try {
    const prices = await FlowerPrice.find().sort({ name: 1 }).lean();
    return res.json({ success: true, prices });
  } catch (error) {
    console.error('Get flower prices failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải bảng giá hoa.' });
  }
};

const createFlowerPrice = async (req, res) => {
  try {
    const price = await FlowerPrice.create({
      name: req.body?.name,
      minPrice: req.body?.minPrice,
      maxPrice: req.body?.maxPrice,
    });
    return res.status(201).json({ success: true, price });
  } catch (error) {
    const duplicate = error.code === 11000;
    return res.status(400).json({
      success: false,
      message: duplicate ? 'Loại hoa này đã có trong bảng giá.' : error.message || 'Thông tin khoảng giá không hợp lệ.',
    });
  }
};

const updateFlowerPrice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

  try {
    const price = await FlowerPrice.findById(req.params.id);
    if (!price) return res.status(404).json({ success: false, message: 'Không tìm thấy loại hoa.' });

    for (const field of ['name', 'minPrice', 'maxPrice']) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) price[field] = req.body[field];
    }
    await price.save();
    return res.json({ success: true, price });
  } catch (error) {
    const duplicate = error.code === 11000;
    return res.status(400).json({
      success: false,
      message: duplicate ? 'Loại hoa này đã có trong bảng giá.' : error.message || 'Thông tin khoảng giá không hợp lệ.',
    });
  }
};

const deleteFlowerPrice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

  try {
    const price = await FlowerPrice.findByIdAndDelete(req.params.id);
    if (!price) return res.status(404).json({ success: false, message: 'Không tìm thấy loại hoa.' });
    return res.json({ success: true, message: 'Đã xóa khoảng giá hoa.' });
  } catch (error) {
    console.error('Delete flower price failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể xóa khoảng giá hoa.' });
  }
};

module.exports = { getFlowerPrices, createFlowerPrice, updateFlowerPrice, deleteFlowerPrice, normalizeFlowerName };
