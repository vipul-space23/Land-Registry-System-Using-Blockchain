import User from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import { sendEmail } from '../utils/sendEmail.js';
const generateToken = (id, role, kycStatus) => {
    return jwt.sign({ id, role, kycStatus }, process.env.JWT_SECRET, {
        expiresIn: '30m',
    });
};
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, walletAddress } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const user = await User.create({
      name,
      email,
      phone,
      password,
      walletAddress,
      aadhaarDocumentPath: req.file ? req.file.path : null, // FIXED: matches schema
      role: "user",
    });

    if (user) {
      // Send welcome email to the user
      try {
        await sendEmail(
          email,
          "Welcome to Land Registry Platform",
          `Hello ${name},\n\nYour registration was successful. Welcome to the Land Registry Platform!`
        );
      } catch (emailError) {
        console.error("Error sending welcome email to user:", emailError);
      }

      res.status(201).json({ message: "User registered successfully. Please log in." });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error("Error registering user:", error);
    if (error.code === 11000) {
      if (error.keyPattern && error.keyPattern.walletAddress) {
        return res.status(400).json({ message: "This MetaMask wallet is already connected to another account!" });
      }
      return res.status(400).json({ message: "Email or data already registered!" });
    }
    res.status(500).json({ message: "Server error during registration." });
  }
};





export const updateUserWallet = async (req, res) => {
  console.log('req.user:', req.user);
  try {
    console.log('--- PATCH /api/users/wallet ---');
    console.log('Body:', req.body);
    console.log('User from token middleware:', req.user);

    // Validate authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: user not found in request.'
      });
    }

    let { walletAddress } = req.body;
    walletAddress = walletAddress?.toLowerCase();

    // Validate wallet format
    if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
      return res.status(400).json({
        success: false,
        message: 'A valid wallet address is required.'
      });
    }

    // Find user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Check if wallet is already used by another account
    const existingUser = await User.findOne({ walletAddress });
    if (existingUser && existingUser._id.toString() !== req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'This wallet address is already in use by another account.'
      });
    }

    // Save wallet to DB
    user.walletAddress = walletAddress;
    const updatedUser = await user.save();

    console.log('[SUCCESS] Wallet saved for user:', updatedUser._id);

    return res.status(200).json({
      success: true,
      message: 'Wallet address saved successfully.',
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        kycStatus: updatedUser.kycStatus,
        walletAddress: updatedUser.walletAddress
      }
    });
  } catch (error) {
    console.error('[CRITICAL ERROR in updateUserWallet]:', error);
    return res.status(500).json({
      success: false,
      message: 'Server Error: ' + error.message
    });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log("Login request body:", req.body);

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password.trim()))) {
    const token = generateToken(user._id, user.role, user.kycStatus);

    // Optional: still set cookie if you want
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 30 * 60 * 1000, // 30 minutes
    });

    // Send user + token in JSON
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      kycStatus: user.kycStatus,
      walletAddress: user.walletAddress,
      token, // <--- frontend can store this
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};


export const logoutUser = (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ message: 'Logged out successfully' });
};
// Login or register via wallet
export const loginWithWallet = async (req, res) => {
  try {
    const { walletAddress } = req.body;

    // Validate wallet format
    if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
      return res.status(400).json({ message: "Valid wallet address required" });
    }

    // Find user with case-insensitive match
    const user = await User.findOne({
      walletAddress: { $regex: new RegExp(`^${walletAddress}$`, "i") }
    }).select(
      '_id name email phone role kycStatus walletAddress propertiesOwned totalValue createdAt'
    );

    if (!user) {
      return res.status(404).json({ message: "Wallet not registered" });
    }

    console.log("Found user for wallet login:", {
      id: user._id,
      name: user.name,
      email: user.email,
      walletAddress: user.walletAddress,
      role: user.role
    });

    // Generate JWT token
    const token = generateToken(user._id, user.role, user.kycStatus);

    // Set cookie
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "strict",
      maxAge: 30 * 60 * 1000,
    });

    // Respond with comprehensive user info
    const responseData = {
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email || null,
      phone: user.phone || null,
      role: user.role,
      kycStatus: user.kycStatus,
      walletAddress: user.walletAddress, // return as stored
      propertiesOwned: user.propertiesOwned || 0,
      totalValue: user.totalValue || 0,
      token,
    };

    console.log("Sending response data:", responseData);
    res.json(responseData);

  } catch (error) {
    console.error("Wallet login error:", error);
    res.status(500).json({ message: "Server error during wallet login" });
  }
};
export const getUserByWallet = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    
    if (!walletAddress) {
      return res.status(400).json({ message: 'Wallet address is required' });
    }

    // Convert input to lowercase
    const normalizedWallet = walletAddress.toLowerCase();

    // Query by lowercase wallet
    const user = await User.findOne({
      walletAddress: normalizedWallet
    }).select('name email phone walletAddress createdAt');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user by wallet:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
export const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id); // Get user ID from token payload

    if (user) {
        // Update fields if they are provided in the request body
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone || user.phone; // Update phone

        // Optional: Add validation for email format or phone number format here if needed

        const updatedUser = await user.save();

        // Respond with the updated user data (excluding sensitive info like nonce if any)
        // You might want to generate a new token if email changes, depending on your auth strategy
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            walletAddress: updatedUser.walletAddress,
            role: updatedUser.role,
            kycStatus: updatedUser.kycStatus,
            // token: updatedToken // If you regenerate token
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// Submit contact form
export const submitContactForm = async (req, res) => {
  try {
    const { name, lastName, email, subject, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required." });
    }

    const adminEmail = process.env.EMAIL_USER;
    if (!adminEmail) {
      return res.status(500).json({ message: "Admin email not configured on server." });
    }

    const emailSubject = subject ? `New Contact Form Inquiry: ${subject}` : `New Contact Form Inquiry from ${name}`;
    const emailBody = `
      You have received a new message from the Land Registry Contact Us form:
      
      Name: ${name} ${lastName || ''}
      Email: ${email}
      Subject: ${subject || 'No subject provided'}
      
      Message:
      ${message}
    `;

    await sendEmail(adminEmail, emailSubject, emailBody);

    res.status(200).json({ message: "Message sent successfully!" });
  } catch (error) {
    console.error("Error sending contact email:", error);
    res.status(500).json({ message: "Failed to send the message. Please try again later." });
  }
};