const express = require('express');
const { protectAdmin } = require('../middleware/authMiddleware');
const {
  getFlowerPrices,
  createFlowerPrice,
  updateFlowerPrice,
  deleteFlowerPrice,
} = require('../controllers/flowerPriceController');

const router = express.Router();

router.use(protectAdmin);
router.route('/').get(getFlowerPrices).post(createFlowerPrice);
router.route('/:id').put(updateFlowerPrice).delete(deleteFlowerPrice);

module.exports = router;
