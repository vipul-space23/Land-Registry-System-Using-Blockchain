import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { 
  preparePropertyRegistration,
  finalizePropertyRegistration,
  verifyPropertyDocuments,
  prepareListingForSale,
  finalizeListingForSale,
  getMarketplaceProperties,
  confirmSale,
  getMyProperties,
  getPropertyById,
  getAllProperties,
  withdrawListing,
  uploadLandPhotos,
  saveLandGeometry
} from '../controllers/propertyController.js';

import { protect, isVerifier, optionalProtect } from '../middlewares/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// --- Multer Configurations ---
const adminUpload = multer({ dest: 'uploads/' });
const userUpload = multer({ storage: multer.memoryStorage() });

// Disk storage for land photos
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../landphotos'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${req.params.id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueSuffix);
  }
});
const photoUpload = multer({
  storage: photoStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per photo
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  }
});


// --- Admin/Verifier Routes ---
router.post(
  '/prepare',
  protect,
  isVerifier,
  adminUpload.fields([
    { name: 'motherDeed', maxCount: 1 },
    { name: 'encumbranceCertificate', maxCount: 1 },
  ]),
  preparePropertyRegistration
);

router.post('/finalize', protect, isVerifier, finalizePropertyRegistration);


// --- User and Public Routes ---
router.post(
  '/verify-documents',
  userUpload.fields([
    { name: 'motherDeed', maxCount: 1 },
    { name: 'encumbranceCertificate', maxCount: 1 },
  ]),
  verifyPropertyDocuments
);

// Listing workflow
router.post('/:id/prepare-listing', protect, prepareListingForSale);
router.post('/:id/finalize-listing', protect, finalizeListingForSale);
router.post('/:id/withdraw-listing', protect, withdrawListing);

// Land photos upload
router.post('/:id/upload-photos', protect, photoUpload.array('photos', 10), uploadLandPhotos);

// Land geometry (drawn boundary)
router.post('/:id/save-geometry', protect, saveLandGeometry);

router.get('/my-properties', protect, getMyProperties);
router.get('/marketplace', protect, getMarketplaceProperties);
router.post('/:id/confirm-sale', protect, confirmSale);
router.get('/all', getAllProperties);
router.get('/:id', optionalProtect, getPropertyById);

export default router;