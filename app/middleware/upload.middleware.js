const multer = require('multer');

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(new Error('รองรับเฉพาะไฟล์รูปภาพ jpg, png, gif และ webp'));
      return;
    }

    callback(null, true);
  },
});

module.exports = {
  image: (req, res, next) => {
    upload.single('image')(req, res, (error) => {
      if (error) {
        res.status(400).json({ ok: false, message: error.message || 'อัปโหลดรูปภาพไม่สำเร็จ' });
        return;
      }

      next();
    });
  },
};
