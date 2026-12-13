const mongoose = require('mongoose');

const authUserSchema = new mongoose.Schema({
    name: { type: String, trim: true, default: '' },
    username: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    lastLogin: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('AuthUser', authUserSchema, 'AuthUsers');
