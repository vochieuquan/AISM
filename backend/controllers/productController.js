const mongoose = require('mongoose');
const Product = require('../models/Product');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const invalidId = (res) => res.status(400).json({ success: false, message: 'Mã sản phẩm không hợp lệ.' });
const categoryAliases = {
  'Hoa bó kỷ yếu, sinh nhật': ['Hoa bó kỷ yếu, sinh nhật', 'Hoa bó kỉ yếu, sinh nhật'],
};

const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort = 'latest' } = req.query;
    const page = Number(req.query.page || 1);
    const limit = Math.min(Number(req.query.limit || 100), 100);
    if (!Number.isInteger(page) || page < 1 || page > 10000 || !Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({ success: false, message: 'Trang sản phẩm không hợp lệ.' });
    }
    const query = {};

    if (category && category !== 'Tất cả') {
      const selectedCategory = String(category).slice(0, 80);
      query.category = categoryAliases[selectedCategory] ? { $in: categoryAliases[selectedCategory] } : selectedCategory;
    }

    if (search) {
      const safeSearch = String(search).trim().slice(0, 80);
      if (safeSearch) query.name = { $regex: escapeRegex(safeSearch), $options: 'i' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const lower = minPrice === undefined ? undefined : Number(minPrice);
      const upper = maxPrice === undefined ? undefined : Number(maxPrice);
      if (
        (lower !== undefined && (!Number.isFinite(lower) || lower < 0)) ||
        (upper !== undefined && (!Number.isFinite(upper) || upper < 0)) ||
        (lower !== undefined && upper !== undefined && lower > upper)
      ) {
        return res.status(400).json({ success: false, message: 'Khoảng giá không hợp lệ.' });
      }

      query.price = {};
      if (lower !== undefined) query.price.$gte = lower;
      if (upper !== undefined) query.price.$lte = upper;
    }

    const sortOptions = {
      latest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      featured: { featured: -1, createdAt: -1 },
    };
    const total = await Product.countDocuments(query);
    const pages = Math.ceil(total / limit);
    if (page > Math.max(pages, 1)) {
      return res.status(400).json({ success: false, message: 'Trang sản phẩm không còn tồn tại.' });
    }
    const priceDirection = sort === 'price_asc' ? 1 : sort === 'price_desc' ? -1 : null;
    const products = priceDirection
      ? await Product.aggregate([
        { $match: query },
        { $addFields: { _sortPrice: { $ifNull: ['$salePrice', '$price'] } } },
        { $sort: { _sortPrice: priceDirection, createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $unset: '_sortPrice' },
      ])
      : await Product.find(query)
        .sort(sortOptions[sort] || sortOptions.latest)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

    return res.json({ success: true, count: products.length, total, page, pages, products });
  } catch (error) {
    console.error('Get products failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải danh sách sản phẩm.' });
  }
};

const getProductById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
    }
    return res.json({ success: true, product });
  } catch (error) {
    console.error('Get product failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải chi tiết sản phẩm.' });
  }
};

const createProduct = async (req, res) => {
  try {
    const body = req.body || {};
    const product = await Product.create({
      name: body.name,
      description: body.description,
      price: body.price,
      salePrice: body.salePrice === '' || body.salePrice === null ? undefined : body.salePrice,
      category: body.category,
      images: Array.isArray(body.images) ? body.images.slice(0, 5) : [],
      inStock: body.inStock !== false,
      featured: body.featured === true,
    });

    return res.status(201).json({ success: true, product });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || 'Thông tin sản phẩm không hợp lệ.' });
  }
};

const updateProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
    }

    const body = req.body || {};
    for (const field of ['name', 'description', 'price', 'category', 'inStock', 'featured']) {
      if (Object.prototype.hasOwnProperty.call(body, field)) product[field] = body[field];
    }
    if (Object.prototype.hasOwnProperty.call(body, 'salePrice')) {
      product.salePrice = body.salePrice === '' || body.salePrice === null ? undefined : body.salePrice;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'images')) {
      if (!Array.isArray(body.images)) {
        return res.status(400).json({ success: false, message: 'Danh sách ảnh không hợp lệ.' });
      }
      product.images = body.images.slice(0, 5);
    }

    await product.save();
    return res.json({ success: true, product });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || 'Thông tin sản phẩm không hợp lệ.' });
  }
};

const deleteProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
    }
    return res.json({ success: true, message: 'Đã xoá sản phẩm thành công.' });
  } catch (error) {
    console.error('Delete product failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể xoá sản phẩm.' });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
