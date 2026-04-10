const express = require('express');
const router = express.Router();
const reportController = require('../../controller/report.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');

router.use(jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi(['admin', 'cashier']));

router.get('/', reportController.getReports);

module.exports = router;
