const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../../uploads/videos');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const multerConfig = {
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024 // 100MB
  },
  fileFilter: (request, file, callback) => {
    // Allowed video MIME types
    const allowedMimeTypes = [
      'video/mp4',
      'video/quicktime',
      'video/webm',
      'video/x-msvideo',
      'video/x-matroska',
      'video/avi',
      'video/mpeg',
      'video/x-ms-wmv',
      'video/3gpp',
      'video/x-flv'
    ];

    // Allowed file extensions
    const allowedExtensions = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.mpeg', '.wmv', '.3gp', '.flv'];

    const extname = path.extname(file.originalname).toLowerCase();
    const mimetype = file.mimetype;

    // Check if file type is allowed
    const isMimetypeAllowed = allowedMimeTypes.includes(mimetype) || mimetype.startsWith('video/');
    const isExtensionAllowed = allowedExtensions.includes(extname);

    // Accept if either MIME type or extension matches (be more permissive)
    if (isMimetypeAllowed || isExtensionAllowed) {
      return callback(null, true);
    } else {
      callback(new Error(`Unsupported media type: ${mimetype}. Supported: MP4, MOV, WEBM, AVI, MKV, MPEG, WMV, 3GP, FLV`));
    }
  }
};

module.exports = multerConfig;
