const express = require('express');
const router = express.Router();
const dashboardController = require('../../controller/dashboard.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.use(jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi(['admin', 'staff', 'cashier', 'kitchen']));

router.get('/', dashboardController.getDashboard);
router.get('/summary', dashboardController.getDashboard);

module.exports = router;
