const mongoose = require('mongoose');
const { isAllowedAdminPassword } = require('./demoAccounts');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flower_shop';
  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);

  const Product = require('../models/Product');
  const User = require('../models/User');
  const { mockProducts } = require('../seed');

  const bootstrapCollection = mongoose.connection.collection('app_metadata');
  const starterDataMarker = await bootstrapCollection.findOne({ _id: 'starter-products-v1' });
  if (!starterDataMarker) {
    if ((await Product.estimatedDocumentCount()) === 0) {
      await Product.insertMany(mockProducts);
      console.log(`Added ${mockProducts.length} starter products.`);
    }
    await bootstrapCollection.updateOne(
      { _id: 'starter-products-v1' },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  }

  const adminUsername = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (process.env.NODE_ENV === 'production' && (!adminUsername || !adminPassword)) {
    throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD are required in production.');
  }
  if (Boolean(adminUsername) !== Boolean(adminPassword)) {
    throw new Error('Set both ADMIN_USERNAME and ADMIN_PASSWORD.');
  }

  if (adminUsername && adminPassword) {
    if (!isAllowedAdminPassword(adminUsername, adminPassword)) {
      throw new Error('ADMIN_PASSWORD must have at least 12 characters, or use the explicitly enabled demo account.');
    }

    let existingAdmin = await User.findOne({ username: adminUsername }).select('+password');
    if (!existingAdmin) {
      existingAdmin = await User.findOne().select('+password');
    }

    if (!existingAdmin) {
      await User.create({ username: adminUsername, password: adminPassword });
      console.log(`Created initial admin account: ${adminUsername}`);
    } else {
      const changedUsername = existingAdmin.username !== adminUsername;
      const changedPassword = !(await existingAdmin.matchPassword(adminPassword));
      if (changedUsername || changedPassword) {
        existingAdmin.username = adminUsername;
        if (changedPassword) existingAdmin.password = adminPassword;
        await existingAdmin.save();
        console.log('Synchronized the configured admin account.');
      }
    }
  } else if ((await User.estimatedDocumentCount()) === 0) {
    console.warn('No admin exists. Set ADMIN_USERNAME and ADMIN_PASSWORD to create one.');
  }
};

module.exports = connectDB;
