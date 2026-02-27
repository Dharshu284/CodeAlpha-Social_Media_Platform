const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const userRoutes = require('./routes/userRoutes');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

// Database connection
const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // 5-second timeout
        });
        console.log('Connected to MongoDB');
    } catch (err) {
        console.warn('Could not connect to MongoDB, starting in-memory database...', err.message);
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            const mongoUri = mongoServer.getUri();
            await mongoose.connect(mongoUri);
            console.log('Connected to In-Memory MongoDB at', mongoUri);

            // Seed data if using in-memory
            console.log('Seeding in-memory database...');
            const { seedDataInternal } = require('./seed_internal');
            await seedDataInternal();
        } catch (memErr) {
            console.error('Failed to start in-memory database:', memErr.message);
            process.exit(1);
        }
    }
};

// Root route - Redirect to index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = process.env.PORT || 5000;

// Start server after DB connection
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`\n🚀 Server is ready and running!`);
        console.log(`🔗 Access the platform at: http://localhost:${PORT}`);
    });
};

startServer();
