const express = require('express');
const router = express.Router();
exports.router = router;
const path = require('path');
const middleware = require('../../middleware/jwt.middleware');

// Unified login page (for all roles)
router.get('/login', (req, res) => {
  // ถ้า login แล้ว ให้ redirect ไปหน้าที่เหมาะสม
  if (req.user) {
    const authService = require('../../service/auth.service');
    return res.redirect(authService.getRedirectPath(req.user));
  }
  
  res.render(path.join(__dirname, '../../../views/page/auth/login.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'เข้าสู่ระบบ - ร้านอาหารบ้านสวน'
  });
});

// Unified register page
router.get('/register', (req, res) => {
  if (req.user) {
    const authService = require('../../service/auth.service');
    return res.redirect(authService.getRedirectPath(req.user));
  }
  
  res.render(path.join(__dirname, '../../../views/page/auth/register.ejs'), {
    layout: path.join(__dirname, '../../../views/layouts/main.layout.ejs'),
    title: 'สมัครสมาชิก - ร้านอาหารบ้านสวน'
  });
});

module.exports = router;
