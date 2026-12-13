require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const projectRoutes = require('./routes/projectRoutes');
const { requireAuth } = require('./middleware/auth');
const ensureAdminAccount = require('./services/adminSeed');

const app = express();
const port = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
}

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

app.get('/', (req, res) => {
    res.send('ჩემი ბექენდ სერვერი მუშაობს');
});

app.use('/api/auth', authRoutes);
app.use('/api', requireAuth);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/projects', projectRoutes);

mongoose.connection.on('connected', () => {
    void ensureAdminAccount();
});
if (mongoose.connection.readyState === 1) {
    void ensureAdminAccount();
}

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB (Backend-Crud)');
        return ensureAdminAccount();
    })
    .catch((err) => console.error('MongoDB error:', err));

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
