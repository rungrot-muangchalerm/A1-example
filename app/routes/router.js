const express = require('express');
const path = require('path');
const router = express.Router();

// Mount frontend routes (render EJS)
router.use(require('./frontend/frontend.routes'));

// Mount API routes
router.use('/api', require('./api/api.routes'));

// 500 Error Handler - ตอบกลับตรงๆ ไม่มีการ wrap
router.use((error, req, res, next) => {
  console.error(error);
  res.status(500);
  res.send('Server Error: ' + error.message);
});

// 404 Handler - ตอบกลับตรงๆ
router.use((req, res) => {
  res.status(404);
  res.send('Not Found: ' + req.path);
});

module.exports = router;
