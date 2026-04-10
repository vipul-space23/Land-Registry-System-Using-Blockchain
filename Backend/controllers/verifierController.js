import User from '../models/userModel.js';
import Property from '../models/propertyModel.js';
import {sendEmail} from '../utils/sendEmail.js';
import path from 'path';
import fs from 'fs';

// @desc    Get all verified users
// @route   GET /api/verifier/verified-users
// @access  Private/Verifier
export const getVerifiedUsers = async (req, res) => {
  try {
    const { email } = req.query;
    const filter = { 
      kycStatus: 'verified', 
      role: 'user' 
    };

    if (email) {
      filter.email = { $regex: `^${email}`, $options: 'i' };
    }

    const verifiedUsers = await User.find(filter)
      .select('-password')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: verifiedUsers.length,
      data: verifiedUsers
    });
  } catch (error) {
    console.error('Error fetching verified users:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching verified users'
    });
  }
};

// @desc    Get all unverified users (pending KYC)
// @route   GET /api/verifier/unverified-users
// @access  Private/Verifier
export const getUnverifiedUsers = async (req, res) => {
  try {
    const users = await User.find({ kycStatus:"pending" }).select('-password');
    res.json({ success: true, data: users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching unverified users' });
  }
};

// @desc    View a specific user's Aadhaar document
// @route   GET /api/verifier/users/:userId/aadhaar
// @access  Private/Verifier
export const getAadhaar = async (req, res) => {
  try {
    if (req.user.role !== 'verifier') return res.status(403).json({ message: 'Access denied' });

    const user = await User.findById(req.params.userId);
    if (!user || !user.aadhaarDocumentPath) return res.status(404).json({ message: 'Aadhaar not found' });

    res.sendFile(user.aadhaarDocumentPath, { root: process.cwd() }); // FIXED: matches schema
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};


// @desc    Verify or reject a user
// @route   PUT /api/verifier/users/:id/status
// @access  Private/Verifier
export const verifyUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { verified } = req.body; // expects 'verified' or 'rejected'

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Map boolean or string to enum string
    let status;
    if (verified === true || verified === 'verified') status = 'verified';
    else if (verified === false || verified === 'rejected') status = 'rejected';
    else return res.status(400).json({ message: 'Invalid KYC status' });

    user.kycStatus = status;
    await user.save();
    if (status === "verified") {
      await sendEmail(
        user.email,
        "Your Account Has Been Verified ✅",
        `Hello ${user.name || ''},\n\nGreat news! Your account on the Land Registry Platform has been successfully verified by the Land Inspector.\n\nYou can now log in using your MetaMask wallet and start exploring all platform features.\n\n🔗 Login here: http://localhost:3000/login\n\nIf you need any assistance, feel free to reach out to our support team anytime!\n\nBest regards,\nLand Registry Platform Team`
      );
    } else if (status === "rejected") {
      await sendEmail(
        user.email,
        "Action Required: Registration Rejected ❌",
        `Hello ${user.name || ''},\n\nWe regret to inform you that your registration on the Land Registry Platform could not be verified by the Land Inspector.\n\nReason: The Aadhaar document provided was invalid or unreadable. Please log back into your account and re-upload a correct and clear copy of your Aadhaar card.\n\n🔗 Login here: http://localhost:3000/login\n\nOnce uploaded, our team will review your application again.\n\nBest regards,\nLand Registry Platform Team`
      );
    }


    res.json({ message: `User has been ${status} successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating user status' });
  }
};


// @desc    Get all properties pending verification
// @route   GET /api/verifier/pending-properties
// @access  Private/Verifier
export const getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.find({ status: 'pending_verification' })
      .populate('owner', 'name email');
    res.json({ success: true, data: properties });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error while fetching pending properties' });
  }
};
