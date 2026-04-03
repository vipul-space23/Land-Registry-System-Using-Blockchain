import express from 'express';
import { registerUser, loginUser, logoutUser,updateUserWallet,loginWithWallet,getUserByWallet,updateUserProfile, submitContactForm } from '../controllers/authController.js';
import { protect, isVerifier } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';
const router = express.Router();

router.post('/register',upload.single("aadhaar") ,registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.patch('/wallet', protect, updateUserWallet);
router.post("/wallet-login", loginWithWallet);
router.get('/by-wallet/:walletAddress', getUserByWallet);
router.patch('/profile',protect, updateUserProfile);
router.post('/contact', submitContactForm);

export default router;
