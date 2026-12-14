const mongoose = require('mongoose');

const normalizeFlowerName = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .replace(/Đ/g, 'D')
  .trim()
  .toLocaleLowerCase('vi');

const flowerPriceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên hoa.'],
      trim: true,
      maxlength: [100, 'Tên hoa tối đa 100 ký tự.'],
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    minPrice: {
      type: Number,
      required: [true, 'Vui lòng nhập giá thấp nhất.'],
      min: [0, 'Giá không được âm.'],
      max: [1000000000, 'Giá vượt quá giới hạn.'],
    },
    maxPrice: {
      type: Number,
      required: [true, 'Vui lòng nhập giá cao nhất.'],
      min: [0, 'Giá không được âm.'],
      max: [1000000000, 'Giá vượt quá giới hạn.'],
      validate: {
        validator(value) {
          return value >= this.minPrice;
        },
        message: 'Giá cao nhất phải lớn hơn hoặc bằng giá thấp nhất.',
      },
    },
  },
  { timestamps: true }
);

flowerPriceSchema.pre('validate', function setNormalizedName(next) {
  this.normalizedName = normalizeFlowerName(this.name);
  next();
});

module.exports = mongoose.model('FlowerPrice', flowerPriceSchema);
module.exports.normalizeFlowerName = normalizeFlowerName;
