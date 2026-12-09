const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: {
    type: String,
    required: true,
    maxlength: 120,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Số lượng tối thiểu là 1'],
    max: [20, 'Mỗi sản phẩm tối đa 20 chiếc trong một đơn'],
  },
});

const orderSchema = new mongoose.Schema(
  {
    customer: {
      name: {
        type: String,
        required: [true, 'Vui lòng cung cấp tên người mua'],
        trim: true,
        maxlength: 80,
      },
      phone: {
        type: String,
        required: [true, 'Vui lòng cung cấp số điện thoại liên hệ'],
        trim: true,
        maxlength: 30,
      },
      address: {
        type: String,
        required: [true, 'Vui lòng cung cấp địa chỉ giao hoa'],
        trim: true,
        maxlength: 240,
      },
      note: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
      deliveryDate: {
        type: String,
        trim: true,
        maxlength: 80,
      },
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0 && items.length <= 30,
        message: 'Đơn hàng phải có từ 1 đến 30 sản phẩm.',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Tổng tiền không được âm'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Order', orderSchema);
