const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

router.get('/', middleware.verify, middleware.role(['admin', 'staff', 'cashier']), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/orders/list.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'รายการออเดอร์ - ร้านอาหารบ้านสวน'
  });
});

router.get('/new', middleware.verify, middleware.role(['admin', 'staff', 'cashier']), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/orders/new.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เปิดออเดอร์ใหม่ - ร้านอาหารบ้านสวน'
  });
});

router.get('/:orderId', middleware.verify, middleware.role(['admin', 'staff', 'cashier']), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/orders/detail.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'รายละเอียดออเดอร์ - ร้านอาหารบ้านสวน'
  });
});

module.exports = router;
