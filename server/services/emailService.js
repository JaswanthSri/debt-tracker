// server/services/emailService.js
const nodemailer = require('nodemailer');
require('dotenv').config();

// Nodemailer transporter [cite: 192]
const transporter = nodemailer.createTransport({
    service: 'gmail', // Can be any service [cite: 194]
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Helper to generate JWT token (will be added to utils/generateToken.js later)
const generateToken = (id) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

const sendVerificationEmail = async (user) => {
    // In a real application, the token would be stored on the user document
    // and a link like this would be sent. For simplicity, we use the user's ID
    // in the token and send the token in the email body.

    const token = generateToken(user._id); // Reusing JWT for token
    const verificationLink = `YOUR_FRONTEND_URL/verify?token=${token}`; // Example link

    const mailOptions = {
        to: user.email, // Works with any domain [cite: 202]
        subject: 'Debt Tracker: Verify Your Email Address',
        html: `
            <p>Hello ${user.name},</p>
            <p>Please click the link below to verify your email address and activate your Debt Tracker account:</p>
            <a href="${verificationLink}">Verify My Email</a>
            <p>Or use this token: ${token}</p>
            <p>This token expires in 7 days.</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Verification email sent successfully');
    } catch (error) {
        console.error('Error sending verification email:', error);
        // Handle error, maybe log to a file
    }
};

module.exports = { sendVerificationEmail };