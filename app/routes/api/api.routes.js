const express = require('express');
const router = express.Router();
const apiController = require('../../controller/api.controller');

router.get('/health', apiController.health);
router.get('/public/menu', apiController.getPublicMenu);

router.use('/auth', require('./auth.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/kitchen', require('./kitchen.routes'));
router.use('/reports', require('./reports.routes'));
router.use('/customer', require('./customer.routes'));

module.exports = router;
