const express = require('express');
const path = require('path');
const router = express.Router();

// Mount frontend routes (render EJS)
router.use(require('./frontend/frontend.routes'));

// Mount API routes
router.use('/api', require('./api/api.routes'));

// 500 Error Handler
router.use((error, req, res, next) => {
  console.error(error);
  if (req.path.startsWith('/api')) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาด' });
    return;
  }
  res.status(500).render('page/500', { title: 'เกิดข้อผิดพลาด' });
});

// 404 Handler
router.use((req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ message: 'ไม่พบข้อมูล' });
    return;
  }
  res.status(404).render('page/404', { title: 'ไม่พบหน้าที่คุณต้องการ' });
});

module.exports = router;
