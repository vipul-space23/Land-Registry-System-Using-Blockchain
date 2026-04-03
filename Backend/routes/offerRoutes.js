import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import {
  submitOffer,
  getOffersForProperty,
  acceptOffer,
  rejectOffer,
  getMyOffers,
} from '../controllers/offerController.js';

const router = express.Router();

// Buyer: submit an offer on a listed property
router.post('/:propertyId', protect, submitOffer);

// Buyer: view all their own offers
router.get('/my-offers', protect, getMyOffers);

// Seller: view all offers on their property
router.get('/property/:propertyId', protect, getOffersForProperty);

// Seller: accept or reject a specific offer
router.put('/:offerId/accept', protect, acceptOffer);
router.put('/:offerId/reject', protect, rejectOffer);

export default router;
