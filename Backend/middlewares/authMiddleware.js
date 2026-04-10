import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import Property from '../models/propertyModel.js';
import {ethers} from 'ethers';
// Protect routes (check JWT)
export const protect = async (req, res, next) => {
  let token = req.cookies.jwt;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) return res.status(401).json({ message: "Not authorized, no token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next();
  } catch (err) {
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// Soft protect: populates req.user if token exists, but doesn't block if not
export const optionalProtect = async (req, res, next) => {
  let token = req.cookies.jwt;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    next();
  } catch (err) {
    // If token is invalid, we just proceed as guest
    next();
  }
};


// Middleware to check if user is a KYC-verified Seller/Owner
export const isVerifiedSeller = (req, res, next) => {
    const isAuthorizedRole = req.user && (req.user.role === 'Seller' || req.user.role === 'User');

    if (isAuthorizedRole && req.user.kycStatus === 'verified') {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Action requires a KYC-verified Seller or Owner.' });
    }
};

// Middleware to check if user is a Verifier or LDR Officer (case-insensitive)
export const isVerifier = (req, res, next) => {
    const role = req.user?.role?.toLowerCase();
    if (role === 'verifier' || role === 'ldr officer') {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Verifier access required.' });
    }
};
// In /middlewares/authMiddleware.js
export const isOwner = async (req, res, next) => {
    const property = await Property.findById(req.params.id);

    if (!property) {
        return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user.id) {
        return res.status(403).json({ message: 'User not authorized for this property' });
    }
    
    // If the checks pass, attach the property to the request and continue
    req.property = property; 
    next();
};
export const authMiddleware = (req, res, next) => {
  try {
    const { walletAddress, signature, signedMessage } = req.body;
    if (!walletAddress || !signature || !signedMessage) {
      return res.status(401).json({ message: 'Authentication details missing.' });
    }

    // Recover the address that signed the message
    const recoveredAddress = ethers.utils.verifyMessage(signedMessage, signature);

    // Check if the recovered address matches the one provided
    if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(401).json({ message: 'Invalid signature.' });
    }

    // If valid, attach the user's address to the request object for later use
    req.user = { walletAddress: recoveredAddress.toLowerCase() };
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed.' });
  }
};
