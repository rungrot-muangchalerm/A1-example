const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

// Customer routes (ต้อง login และเป็น customer เท่านั้น)
router.get('/menu', middleware.verifyToken, middleware.requireRole('customer', '/login'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/customer/menu.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'สั่งอาหาร - ร้านอาหารบ้านสวน'
  });
});

router.get('/orders', middleware.verifyToken, middleware.requireRole('customer', '/login'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/customer/history.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs')
  });
});

router.get('/orders/:orderId', middleware.verifyToken, middleware.requireRole('customer', '/login'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/customer/order-detail.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs')
  });
});

module.exports = router;
