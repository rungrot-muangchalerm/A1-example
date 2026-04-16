const express = require('express');
const router = express.Router();
const apiController = require('../../controller/api.controller');
const adminController = require('../../controller/admin.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.get('/health', apiController.health);
router.get('/menu', apiController.getMenu);
router.get('/user/:userId', jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi('admin'), adminController.getUser);

router.use('/auth', require('./auth.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/orders', require('./orders.routes'));
router.use('/kitchen', require('./kitchen.routes'));
router.use('/reports', require('./reports.routes'));
router.use('/customer', require('./customer.routes'));

module.exports = router;
