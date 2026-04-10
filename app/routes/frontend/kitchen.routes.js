const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

router.get('/', middleware.verify, middleware.role(['admin', 'kitchen']), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/kitchen/index.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'คิวครัว - ร้านอาหารบ้านสวน'
  });
});

module.exports = router;
