const express = require('express');
const router = express.Router();
const kitchenController = require('../../controller/kitchen.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.use(jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi(['admin', 'kitchen']));

router.get('/queue', kitchenController.getQueue);
router.post('/items/:itemId/status', kitchenController.updateItemStatus);

module.exports = router;
