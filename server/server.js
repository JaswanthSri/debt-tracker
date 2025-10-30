// server/server.js
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes'); // Will be created later
const userRoutes = require('./routes/userRoutes'); // Will be created later

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(express.json()); // Body parser

// Rate Limiting (100 requests per minute per IP) [cite: 260]
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // Limit each IP to 100 requests per window
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', limiter);

// Routes [cite: 151]
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
// More routes (transactions, notifications) will be added in later phases

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));