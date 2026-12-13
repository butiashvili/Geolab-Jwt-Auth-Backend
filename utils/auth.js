const jwt = require('jsonwebtoken');

const createToken = (user) => jwt.sign(
    { userId: user._id.toString(), role: user.role || 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h', algorithm: 'HS256' }
);

const publicUser = (user) => ({
    id: user._id.toString(),
    _id: user._id,
    name: user.name || user.username || user.email.split('@')[0],
    username: user.username || null,
    email: user.email,
    role: user.role || 'user',
    createdAt: user.createdAt || null,
    lastLogin: user.lastLogin || null
});

module.exports = { createToken, publicUser };
