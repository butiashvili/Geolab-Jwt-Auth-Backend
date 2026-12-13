const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const AuthUser = require('../models/AuthUser');

const seedAdminAccount = async () => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        console.warn('Admin bootstrap skipped: set ADMIN_PASSWORD to create the admin account');
        return;
    }
    if (Buffer.byteLength(adminPassword, 'utf8') < 12 || Buffer.byteLength(adminPassword, 'utf8') > 72) {
        console.error('Admin bootstrap skipped: ADMIN_PASSWORD must be 12-72 bytes');
        return;
    }

    const [userByUsername, userByEmail] = await Promise.all([
        AuthUser.findOne({ username: 'admin' }),
        AuthUser.findOne({ email: 'admin@local.dev' })
    ]);
    if (userByUsername && userByEmail && !userByUsername._id.equals(userByEmail._id)) {
        throw new Error('Admin username and email belong to different accounts');
    }

    const existing = userByUsername || userByEmail;
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    if (existing) {
        existing.name = 'Administrator';
        existing.username = 'admin';
        existing.email = 'admin@local.dev';
        existing.password = hashedPassword;
        existing.role = 'admin';
        await existing.save();
        console.log('Admin account is ready');
        return;
    }

    await AuthUser.create({
        name: 'Administrator',
        username: 'admin',
        email: 'admin@local.dev',
        password: hashedPassword,
        role: 'admin'
    });
    console.log('Admin account created');
};

let adminSeedPromise;
const ensureAdminAccount = () => {
    if (mongoose.connection.readyState !== 1) return Promise.resolve();
    if (!adminSeedPromise) {
        adminSeedPromise = seedAdminAccount()
            .catch((err) => {
                console.error('Admin bootstrap failed:', {
                    name: err.name,
                    code: err.code,
                    message: err.message
                });
            })
            .finally(() => {
                adminSeedPromise = null;
            });
    }
    return adminSeedPromise;
};

module.exports = ensureAdminAccount;
