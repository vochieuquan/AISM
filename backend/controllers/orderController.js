const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const validStatuses = ['Pending', 'Confirmed', 'Delivered', 'Cancelled'];

const createOrder = async (req, res) => {
  const body = req.body || {};
  const customer = body.customer || {};
  const rawItems = body.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 30) {
    return res.status(400).json({ success: false, message: 'Giỏ hàng phải có từ 1 đến 30 sản phẩm.' });
  }

  const name = typeof customer.name === 'string' ? customer.name.trim() : '';
  const phone = typeof customer.phone === 'string' ? customer.phone.trim() : '';
  const address = typeof customer.address === 'string' ? customer.address.trim() : '';
  const note = typeof customer.note === 'string' ? customer.note.trim() : '';
  const deliveryDate = typeof customer.deliveryDate === 'string' ? customer.deliveryDate.trim() : '';
  const phoneDigits = phone.replace(/\D/g, '');

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ success: false, message: 'Tên người nhận cần từ 2 đến 80 ký tự.' });
  }
  if (!/^\+?[\d().\s-]+$/.test(phone) || phoneDigits.length < 9 || phoneDigits.length > 15) {
    return res.status(400).json({ success: false, message: 'Số điện thoại chưa đúng định dạng.' });
  }
  if (address.length < 8 || address.length > 240) {
    return res.status(400).json({ success: false, message: 'Địa chỉ giao hàng cần từ 8 đến 240 ký tự.' });
  }
  const deliveryTimestamp = Date.parse(deliveryDate);
  if (!deliveryDate || deliveryDate.length > 80 || !Number.isFinite(deliveryTimestamp) || deliveryTimestamp <= Date.now()) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn thời gian giao hoa.' });
  }
  if (note.length > 1000) {
    return res.status(400).json({ success: false, message: 'Ghi chú tối đa 1000 ký tự.' });
  }

  const quantities = new Map();
  for (const item of rawItems) {
    if (!item || !mongoose.isValidObjectId(item.product)) {
      return res.status(400).json({ success: false, message: 'Giỏ hàng có sản phẩm không hợp lệ.' });
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
      return res.status(400).json({ success: false, message: 'Số lượng mỗi sản phẩm phải từ 1 đến 20.' });
    }

    const productId = String(item.product);
    const quantity = (quantities.get(productId) || 0) + item.quantity;
    if (quantity > 20) {
      return res.status(400).json({ success: false, message: 'Mỗi sản phẩm tối đa 20 chiếc trong một đơn.' });
    }
    quantities.set(productId, quantity);
  }

  try {
    const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
    const productsById = new Map(products.map((product) => [String(product._id), product]));
    const validatedItems = [];
    let totalAmount = 0;

    for (const [productId, quantity] of quantities) {
      const product = productsById.get(productId);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Một sản phẩm trong giỏ hàng không còn tồn tại.' });
      }
      if (!product.inStock) {
        return res.status(409).json({ success: false, message: `Sản phẩm “${product.name}” hiện đã hết hàng.` });
      }

      const price = product.salePrice ?? product.price;
      totalAmount += price * quantity;
      validatedItems.push({ product: product._id, name: product.name, price, quantity });
    }

    const order = await Order.create({
      customer: { name, phone, address, note, deliveryDate },
      items: validatedItems,
      totalAmount,
    });

    return res.status(201).json({ success: true, order });
  } catch (error) {
    console.error('Create order failed:', error);
    return res.status(400).json({ success: false, message: error.message || 'Không thể tạo đơn hàng.' });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(300).lean();
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('Get orders failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể tải danh sách đơn hàng.' });
  }
};

const updateOrderStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Mã đơn hàng không hợp lệ.' });
  }

  const { status } = req.body || {};
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Trạng thái đơn hàng không hợp lệ.' });
  }

  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
    }
    return res.json({ success: true, order });
  } catch (error) {
    console.error('Update order failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái đơn hàng.' });
  }
};

const deleteOrder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Mã đơn hàng không hợp lệ.' });
  }

  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
    }
    return res.json({ success: true, message: 'Đã xoá đơn hàng thành công.' });
  } catch (error) {
    console.error('Delete order failed:', error);
    return res.status(500).json({ success: false, message: 'Không thể xoá đơn hàng.' });
  }
};

module.exports = { createOrder, getOrders, updateOrderStatus, deleteOrder };
