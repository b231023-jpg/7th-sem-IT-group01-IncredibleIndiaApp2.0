const multer = require('multer');

// Images are held in memory only long enough to check magic bytes, re-encode
// and strip EXIF before they reach storage. 5 MB per file, 4 files per post.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 4, fields: 12 },
});

function uploadCommunityImages(req, res, next) {
  upload.array('images', 4)(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400);
      return next(new Error('Each image must be 5 MB or smaller'));
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      res.status(400);
      return next(new Error('You can attach up to 4 images'));
    }
    res.status(400);
    return next(new Error('The image upload could not be read'));
  });
}

module.exports = { uploadCommunityImages };
