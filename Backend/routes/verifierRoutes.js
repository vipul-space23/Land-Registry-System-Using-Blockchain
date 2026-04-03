import express from 'express';
import { 
  getUnverifiedUsers,
  verifyUser,
  getPendingProperties,
  getAadhaar,
  getVerifiedUsers
} from '../controllers/verifierController.js';
import { protect, isVerifier } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All routes protected and only accessible by verifiers
router.use(protect);
router.use(isVerifier);

// Get all verified users
// GET /api/verifier/verified-users
router.get('/verified-users', getVerifiedUsers);

// Get all unverified users (pending KYC)
// GET /api/verifier/pending-users
router.get('/pending-users', getUnverifiedUsers);

// Get all properties pending verification
// GET /api/verifier/pending-properties
router.get('/pending-properties', getPendingProperties);

// Verify or reject a user
// PUT /api/verifier/users/:id/status
router.put('/users/:id/status', verifyUser);

// View a specific user's Aadhaar document
// GET /api/verifier/users/:userId/aadhaar
router.get('/users/:userId/aadhaar', getAadhaar);

export default router;
