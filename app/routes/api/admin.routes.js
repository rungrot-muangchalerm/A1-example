const express = require('express');
const router = express.Router();
const adminController = require('../../controller/admin.controller');
const jwtMiddleware = require('../../middleware/jwt.middleware');
const upload = require('../../middleware/upload.middleware');

router.use(jwtMiddleware.authenticate, jwtMiddleware.requireRoleApi('admin'));

router.get('/users', adminController.getUsers);
router.post('/users/save', adminController.saveUser);
router.post('/users/save/:userId', adminController.saveUser);
router.post('/users/status', adminController.changeUserStatus);
router.get('/categories', adminController.getCategories);
router.post('/categories/save', adminController.saveCategory);
router.post('/categories/deactivate', adminController.deactivateCategory);
router.get('/menu', adminController.getMenu);
router.post('/menu/save', upload.image, adminController.saveMenuItem);
router.post('/menu/deactivate', adminController.deactivateMenuItem);
router.get('/tables', adminController.getTables);
router.post('/tables/save', adminController.saveTable);
router.post('/tables/deactivate', adminController.deactivateTable);

module.exports = router;
