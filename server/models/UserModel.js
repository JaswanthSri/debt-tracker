const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        country: { type: String, default: 'US' },
        preferences: { // User-customizable settings [cite: 215]
            threshold: { type: Number, default: 200 }, // $200 [cite: 217]
            highPriorityDays: { type: Number, default: 3 }, // 3 days [cite: 218]
            lowPriorityDays: { type: Number, default: 5 }, // 5 days [cite: 219]
            preferredEmailTime: { type: String, default: '09:00' }, // 09:00 AM [cite: 220]
        },
        timezone: { type: String, default: 'UTC' },
        verified: { type: Boolean, default: false },
        verificationToken: String,
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },
    { timestamps: true }
);

// Encrypt password before saving [cite: 259]
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;