const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const FlowerPrice = require('../models/FlowerPrice');
const { normalizeFlowerName } = FlowerPrice;

// Demo prices only. The shop must set its own real prices before taking orders.
const samplePrices = [
  ['Hoa hồng', 10000, 20000],
  ['Hoa tulip', 25000, 45000],
  ['Hoa hướng dương', 15000, 25000],
  ['Hoa cẩm chướng', 8000, 15000],
  ['Hoa cẩm tú cầu', 35000, 60000],
  ['Hoa đồng tiền', 7000, 12000],
  ['Hoa ly', 30000, 50000],
  ['Hoa cát tường', 15000, 25000],
  ['Hoa mẫu đơn', 60000, 100000],
  ['Hoa cúc', 5000, 10000],
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flower_shop', { serverSelectionTimeoutMS: 10000 });
    await FlowerPrice.init();
    let added = 0;
    for (const [name, minPrice, maxPrice] of samplePrices) {
      if (await FlowerPrice.exists({ normalizedName: normalizeFlowerName(name) })) continue;
      await FlowerPrice.create({ name, minPrice, maxPrice });
      added++;
    }
    console.log(`Added ${added} demo flower prices. Existing prices were preserved.`);
  } catch (error) {
    console.error('Could not seed demo prices:', error.name);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
