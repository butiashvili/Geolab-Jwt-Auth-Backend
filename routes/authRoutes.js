const express = require('express');
const bcrypt = require('bcryptjs');
const AuthUser = require('../models/AuthUser');
const requireDatabaseConnection = require('../middleware/requireDatabaseConnection');
const { createToken, publicUser } = require('../utils/auth');

const router = express.Router();

router.post('/register', requireDatabaseConnection, async (req, res) => {
    const { email, password, name, username } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedUsername = typeof username === 'string' ? username.trim().toLowerCase() : undefined;
    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72 ||
        (username !== undefined && (!/^[a-z0-9._-]{3,30}$/.test(normalizedUsername) || normalizedUsername === 'admin')) ||
        (name !== undefined && (typeof name !== 'string' || !name.trim()))
    ) {
        return res.status(400).json({
            message: 'საჭიროა სწორი email, 8-72 ბაიტის password და username/name-ის სწორი მნიშვნელობები'
        });
    }

    if (normalizedEmail === 'admin@local.dev') {
        return res.status(409).json({ message: 'ეს email რეგისტრაციისთვის დაჯავშნილია' });
    }

    try {
        const duplicateQuery = [{ email: normalizedEmail }];
        if (normalizedUsername) duplicateQuery.push({ username: normalizedUsername });
        if (await AuthUser.findOne({ $or: duplicateQuery })) {
            return res.status(409).json({ message: 'მომხმარებელი ამ email-ით ან username-ით უკვე არსებობს' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await AuthUser.create({
            name: typeof name === 'string' ? name.trim() : (normalizedUsername || normalizedEmail.split('@')[0]),
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
        });
        res.status(201).json({ token: createToken(user), user: publicUser(user) });
    } catch (err) {
        console.error('Registration failed:', {
            name: err.name,
            code: err.code,
            message: err.message
        });
        if (Number(err.code) === 11000 || (err.keyPattern && (err.keyPattern.email || err.keyPattern.username))) {
            return res.status(409).json({ message: 'მომხმარებელი ამ email-ით ან username-ით უკვე არსებობს' });
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'რეგისტრაციის მონაცემები არასწორია' });
        }
        res.status(500).json({ message: 'რეგისტრაცია ვერ შესრულდა' });
    }
});

router.post('/login', requireDatabaseConnection, async (req, res) => {
    const { email, username, login, password } = req.body || {};
    const identifier = [email, username, login].find((value) => typeof value === 'string' && value.trim());
    if (!identifier || typeof password !== 'string' || !password) {
        return res.status(400).json({ message: 'email/username/login და password სავალდებულოა' });
    }

    try {
        const normalizedIdentifier = identifier.trim().toLowerCase();
        const user = await AuthUser.findOne({
            $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }]
        }).select('+password');
        if (!user) {
            if (normalizedIdentifier === 'admin' || normalizedIdentifier === 'admin@local.dev') {
                console.info('Admin login failed: account not found');
            }
            return res.status(401).json({ message: 'არასწორი email ან password' });
        }
        if (!(await bcrypt.compare(password, user.password))) {
            if (user.role === 'admin' || normalizedIdentifier === 'admin' || normalizedIdentifier === 'admin@local.dev') {
                console.info('Admin login failed: invalid credentials');
            }
            return res.status(401).json({ message: 'არასწორი email ან password' });
        }
        user.lastLogin = new Date();
        await user.save();
        if (user.role === 'admin') console.info('Admin login successful');
        res.status(200).json({ token: createToken(user), user: publicUser(user) });
    } catch (err) {
        console.error('Login failed:', {
            name: err.name,
            code: err.code,
            message: err.message
        });
        res.status(500).json({ message: 'ავტორიზაცია ვერ შესრულდა' });
    }
});

module.exports = router;
