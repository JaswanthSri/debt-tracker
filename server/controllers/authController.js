// server/controllers/authController.js
const User = require('../models/UserModel');
const { sendVerificationEmail } = require('../services/emailService');
const generateToken = require('../utils/generateToken'); // To be created

// @desc    Register a new user [cite: 54, 153]
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
    const { name, email, password, country, threshold, highPriorityDays, lowPriorityDays, preferredEmailTime } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    try {
        // Create user with provided settings or defaults [cite: 59]
        const user = await User.create({
            name,
            email,
            password, // Will be hashed in the pre-save hook
            country,
            preferences: { threshold, highPriorityDays, lowPriorityDays, preferredEmailTime },
            // verified: false by default
        });

        // Send verification email [cite: 61]
        await sendVerificationEmail(user);

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            verified: user.verified,
            message: 'User registered. Email verification sent.',
            token: generateToken(user._id), // Optionally log in after registration
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Authenticate user & get token [cite: 154]
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                verified: user.verified,
                token: generateToken(user._id), // Secure session management [cite: 259]
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify user email [cite: 61, 155]
// @route   POST /api/auth/verify-email
const verifyEmail = async (req, res) => {
    const { token } = req.body;
    // In a real app, you would verify the token against a temporary one stored in the DB.
    // For simplicity, we decode the JWT token that was sent in the email.
    const jwt = require('jsonwebtoken');

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.verified) {
            return res.status(400).json({ message: 'Email already verified' });
        }

        user.verified = true;
        await user.save(); // Update: Reflects status change [cite: 102]

        res.json({ message: 'Email successfully verified', verified: true });
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

module.exports = { registerUser, loginUser, verifyEmail };