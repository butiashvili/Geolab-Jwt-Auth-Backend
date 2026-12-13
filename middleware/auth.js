const jwt = require('jsonwebtoken');
const AuthUser = require('../models/AuthUser');

const requireAuth = (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const match = authorization.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
        return res.status(401).json({ message: 'ავტორიზაცია საჭიროა' });
    }

    try {
        const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
        if (!payload || typeof payload.userId !== 'string') {
            return res.status(401).json({ message: 'არასწორი ან ვადაგასული token' });
        }
        req.auth = {
            userId: payload.userId,
            role: typeof payload.role === 'string' ? payload.role : 'user'
        };
        next();
    } catch (err) {
        res.status(401).json({ message: 'არასწორი ან ვადაგასული token' });
    }
};

const isAdmin = async (req, res, next) => {
    try {
        const user = await AuthUser.findById(req.auth.userId).select('role');
        if (!user) return res.status(401).json({ message: 'მომხმარებელი ვერ მოიძებნა' });
        if (user.role !== 'admin' || req.auth.role !== 'admin') {
            return res.status(403).json({ message: 'ადმინისტრატორის უფლება საჭიროა' });
        }
        next();
    } catch (err) {
        console.error('Admin authorization failed:', {
            name: err.name,
            code: err.code,
            message: err.message
        });
        res.status(500).json({ message: 'ადმინისტრატორის უფლებების შემოწმება ვერ მოხერხდა' });
    }
};

module.exports = { requireAuth, isAdmin };
