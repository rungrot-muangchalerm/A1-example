const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

router.get('/', middleware.verify, middleware.role(['admin', 'staff', 'cashier', 'kitchen']), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/dashboard.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'แดชบอร์ด - ร้านอาหารบ้านสวน'
  });
});

module.exports = router;
