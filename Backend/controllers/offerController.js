import Offer from '../models/offerModel.js';
import Property from '../models/propertyModel.js';

// POST /api/offers/:propertyId — buyer submits an offer
export const submitOffer = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { offerPrice, message } = req.body;
    const buyerId = req.user._id;

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.status !== 'listed_for_sale')
      return res.status(400).json({ message: 'Property is not listed for sale' });
    if (property.owner.toString() === buyerId.toString())
      return res.status(400).json({ message: 'You cannot make an offer on your own property' });

    // Prevent duplicate pending offer from same buyer
    const existing = await Offer.findOne({ property: propertyId, buyer: buyerId, status: 'pending' });
    if (existing)
      return res.status(400).json({ message: 'You already have a pending offer on this property. Withdraw it first.' });

    const offer = await Offer.create({ property: propertyId, buyer: buyerId, offerPrice, message });
    await offer.populate('buyer', 'name email');
    res.status(201).json({ message: 'Offer submitted successfully', offer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/offers/property/:propertyId — seller views all offers on their property
export const getOffersForProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied — not your property' });

    const offers = await Offer.find({ property: propertyId })
      .populate('buyer', 'name email walletAddress')
      .sort({ createdAt: -1 });

    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/offers/:offerId/accept — seller accepts an offer
export const acceptOffer = async (req, res) => {
  try {
    const { offerId } = req.params;
    const offer = await Offer.findById(offerId).populate('property');
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    if (offer.property.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied — not your property' });
    if (offer.status !== 'pending')
      return res.status(400).json({ message: 'Only pending offers can be accepted' });

    // Accept this offer
    offer.status = 'accepted';
    await offer.save();

    // Update the property's listed price in the DB to match the accepted offer price
    const propertyToUpdate = await Property.findById(offer.property._id);
    if (propertyToUpdate) {
      propertyToUpdate.price = offer.offerPrice;
      await propertyToUpdate.save();
    }

    // Reject all other pending offers for same property
    await Offer.updateMany(
      { property: offer.property._id, _id: { $ne: offerId }, status: 'pending' },
      { $set: { status: 'rejected' } }
    );

    await offer.populate('buyer', 'name email walletAddress');
    res.json({ message: 'Offer accepted', offer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/offers/:offerId/reject — seller rejects a specific offer
export const rejectOffer = async (req, res) => {
  try {
    const { offerId } = req.params;
    const offer = await Offer.findById(offerId).populate('property');
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    if (offer.property.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied — not your property' });
    if (offer.status !== 'pending')
      return res.status(400).json({ message: 'Only pending offers can be rejected' });

    offer.status = 'rejected';
    await offer.save();
    res.json({ message: 'Offer rejected', offer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/offers/my-offers — buyer sees their own offers
export const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ buyer: req.user._id })
      .populate('property', 'propertyAddress district area areaUnit price status propertyId tokenId owner')
      .sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
