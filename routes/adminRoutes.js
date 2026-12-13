const express = require('express');
const AuthUser = require('../models/AuthUser');
const requireDatabaseConnection = require('../middleware/requireDatabaseConnection');
const { isAdmin } = require('../middleware/auth');
const { publicUser } = require('../utils/auth');

const router = express.Router();

router.get('/users', requireDatabaseConnection, isAdmin, async (req, res) => {
    try {
        const users = await AuthUser.find()
            .select('_id name username email role createdAt lastLogin')
            .sort({ createdAt: -1 });
        res.status(200).json(users.map(publicUser));
    } catch (err) {
        console.error('Admin users query failed:', {
            name: err.name,
            code: err.code,
            message: err.message
        });
        res.status(500).json({ message: 'მომხმარებლების სიის ჩატვირთვა ვერ მოხერხდა' });
    }
});

module.exports = router;
