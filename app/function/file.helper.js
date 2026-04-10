const fs = require('fs');
const path = require('path');

function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
}

module.exports = {
  saveUpload: (file, prefix = 'file') => {
    if (!file) return null;

    const uploadsDir = path.join(__dirname, '../../assets/uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const extension = path.extname(file.originalname || '') || '.bin';
    const filename = sanitizeFilename(`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`);
    const fullPath = path.join(uploadsDir, filename);
    fs.writeFileSync(fullPath, file.buffer);

    return `/assets/uploads/${filename}`;
  },
};
