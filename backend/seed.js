const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Post = require('./models/Post');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Post.deleteMany({});

        // Create Users
        const user1 = new User({
            username: 'tara',
            email: 'dharsh@gmail.com',
            password: '12345',
            bio: '🌎 Learning every day\n💭 Growing every day',
            profile_pic: 'assets/tara.png'
        });
        const user2 = new User({
            username: 'bob',
            email: 'bob@example.com',
            password: 'password123',
            bio: 'Tech enthusiast and gamer.',
            profile_pic: 'https://i.pravatar.cc/150?u=bob'
        });
        const user3 = new User({
            username: 'max',
            email: 'max@example.com',
            password: '12345',
            bio: 'Anime lover and aspiring artist. ✨',
            profile_pic: 'assets/max.jpg'
        });

        await user1.save();
        await user2.save();
        await user3.save();

        // Setup Follows
        user1.following.push(user2._id);
        user2.followers.push(user1._id);
        user1.following.push(user3._id);
        user3.followers.push(user1._id);
        await user1.save();
        await user2.save();
        await user3.save();

        // Create Posts
        const post2 = new Post({
            user: user2._id,
            content: 'Just finished a great coding session. Feeling productive!',
            image: 'assets/coding.png',
            likes: [user1._id, user3._id],
            likes_count: 2
        });

        const post3 = new Post({
            user: user3._id,
            content: 'Exploring the mountains today. The view is breath-taking!',
            image: 'assets/max_post.jpg'
        });

        await post2.save();
        await post3.save();

        console.log('Dummy data seeded successfully!');
        process.exit();
    } catch (err) {
        console.error('Error seeding data:', err);
        process.exit(1);
    }
};

seedData();
