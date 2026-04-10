const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

// Users
router.get('/users', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/users.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'จัดการผู้ใช้ - ร้านอาหารบ้านสวน'
  });
});
router.get('/users/new', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/users-new.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เพิ่มผู้ใช้ใหม่ - ร้านอาหารบ้านสวน'
  });
});
router.get('/users/:userId/edit', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/users-edit.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'แก้ไขผู้ใช้ - ร้านอาหารบ้านสวน',
    userId: req.params.userId
  });
});

// Categories
router.get('/categories', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/categories.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'จัดการหมวดหมู่ - ร้านอาหารบ้านสวน'
  });
});
router.get('/categories/new', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/categories-new.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เพิ่มหมวดหมู่ - ร้านอาหารบ้านสวน'
  });
});
router.get('/categories/:categoryId/edit', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/categories-edit.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'แก้ไขหมวดหมู่ - ร้านอาหารบ้านสวน',
    categoryId: req.params.categoryId
  });
});

// Menu Items
router.get('/menu', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/menu.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'จัดการเมนู - ร้านอาหารบ้านสวน'
  });
});
router.get('/menu/new', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/menu-new.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เพิ่มเมนูใหม่ - ร้านอาหารบ้านสวน'
  });
});
router.get('/menu/:menuItemId/edit', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/menu-edit.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'แก้ไขเมนู - ร้านอาหารบ้านสวน',
    menuItemId: req.params.menuItemId
  });
});

// Tables
router.get('/tables', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/tables.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'จัดการโต๊ะ - ร้านอาหารบ้านสวน'
  });
});
router.get('/tables/new', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/tables-new.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เพิ่มโต๊ะใหม่ - ร้านอาหารบ้านสวน'
  });
});
router.get('/tables/:tableId/edit', middleware.verify, middleware.role('admin'), (req, res) => {
  res.render(path.join(__dirname, '../../../views/page/admin/tables-edit.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'แก้ไขโต๊ะ - ร้านอาหารบ้านสวน',
    tableId: req.params.tableId
  });
});

module.exports = router;
