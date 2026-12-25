const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

dotenv.config();

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

let upload;

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'cafe-uploads',
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif']
    }
  });

  upload = multer({
    storage,
    limits: { fileSize: 5000000 } // 5MB limit
  });
} else {
  upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5000000 }
  });
}

module.exports = { upload, hasCloudinaryConfig };
