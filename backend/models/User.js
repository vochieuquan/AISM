const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { isAllowedAdminPassword } = require('../config/demoAccounts');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Vui lòng cung cấp tài khoản'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 50,
    },
    password: {
      type: String,
      required: [true, 'Vui lòng cung cấp mật khẩu'],
      validate: {
        validator(value) { return isAllowedAdminPassword(this.username, value); },
        message: 'Mật khẩu cần ít nhất 12 ký tự, hoặc dùng tài khoản demo đã được bật.',
      },
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
