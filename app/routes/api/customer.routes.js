const express = require('express');
const router = express.Router();
const customerController = require('../../controller/customer.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.use(jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi('customer'));

router.get('/orders', customerController.getOrders);

module.exports = router;
