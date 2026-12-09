const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên hoa'],
      trim: true,
      maxlength: [120, 'Tên sản phẩm tối đa 120 ký tự'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Mô tả tối đa 2000 ký tự'],
    },
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá bán'],
      min: [0, 'Giá bán không được âm'],
      max: [1000000000, 'Giá sản phẩm vượt quá giới hạn'],
    },
    salePrice: {
      type: Number,
      min: [0, 'Giá khuyến mãi không được âm'],
      max: [1000000000, 'Giá khuyến mãi vượt quá giới hạn'],
      validate: {
        validator: function (value) {
          return !value || value < this.price;
        },
        message: 'Giá khuyến mãi phải nhỏ hơn giá gốc',
      },
    },
    category: {
      type: String,
      required: [true, 'Vui lòng nhập danh mục hoa'],
      trim: true,
      maxlength: [80, 'Tên danh mục tối đa 80 ký tự'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length >= 1 && images.length <= 5 && images.every((image) => /^https:\/\//i.test(image)),
        message: 'Sản phẩm cần từ 1 đến 5 ảnh HTTPS.',
      },
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Product', productSchema);
