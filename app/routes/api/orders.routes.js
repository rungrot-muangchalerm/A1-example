const express = require('express');
const router = express.Router();
const orderController = require('../../controller/order.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.use(jwtMiddleware.authenticate);

router.get('/', jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier']), orderController.getOrders);
router.get('/form-data', jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier']), orderController.getFormData);
router.post('/', orderController.createOrder);
router.get('/:orderId', orderController.getOrderDetail);
router.post('/:orderId/items', orderController.addItem);
router.post('/:orderId/items/:itemId/update', orderController.updateItem);
router.post('/:orderId/items/:itemId/cancel', orderController.cancelItem);
router.post('/:orderId/submit', orderController.submitToKitchen);
router.post('/:orderId/discount', jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier']), orderController.updateDiscount);
router.post('/:orderId/pay', jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier']), orderController.recordPayment);
router.post('/:orderId/close', jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier']), orderController.closeOrder);

module.exports = router;
