const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');

router.get('/', (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/index.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'ร้านอาหารบ้านสวน - อร่อยทุกเมนู สดใหม่ทุกวัน'
  });
});

// Mount login/register at root level
router.use('/', require('./auth.routes'));

// Mount other routes
router.use('/dashboard', require('./dashboard.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/kitchen', require('./kitchen.routes'));
router.use('/reports', require('./reports.routes'));
router.use('/customer', require('./customer.routes'));

module.exports = router;
