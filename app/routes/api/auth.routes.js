const express = require('express');
const router = express.Router();
const authController = require('../../controller/auth.controller');

// Unified endpoints - ไม่ต้องแยก staff/customer อีกต่อไป
router.post('/login', authController.login);           // Login เดียวสำหรับทุก role
router.post('/register', authController.register);     // Register
router.post('/logout', authController.logout);         // Logout
router.get('/me', authController.me);                  // Get current user

module.exports = router;
