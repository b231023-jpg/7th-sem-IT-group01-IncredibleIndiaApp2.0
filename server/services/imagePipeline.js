const sharp = require('sharp');

// Magic-byte signatures. The browser-supplied MIME type and file extension are
// never trusted; only these four/five byte checks decide whether an upload is
// really a JPEG, PNG or WebP.
function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

/**
 * Re-encode every upload as WebP at most 1600px on the long edge. Re-encoding
 * drops EXIF entirely (including GPS), and `.rotate()` applies the EXIF
 * orientation before that metadata is discarded so phone photos are upright.
 */
async function processImage(buffer) {
  const type = detectImageType(buffer);
  if (!type) {
    const error = new Error('Only JPEG, PNG and WebP images are allowed');
    error.statusCode = 400;
    throw error;
  }

  const { data, info } = await sharp(buffer, { failOn: 'error' })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  return { buffer: data, width: info.width, height: info.height, format: 'webp' };
}

module.exports = { detectImageType, processImage };
