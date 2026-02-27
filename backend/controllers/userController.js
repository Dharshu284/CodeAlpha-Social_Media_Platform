const User = require('../models/User');

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.followUser = async (req, res) => {
    try {
        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToFollow) return res.status(404).json({ error: 'User not found' });
        if (userToFollow._id.equals(currentUser._id)) return res.status(400).json({ error: 'You cannot follow yourself' });

        const isFollowing = currentUser.following.includes(userToFollow._id);

        if (isFollowing) {
            // Unfollow
            currentUser.following = currentUser.following.filter(id => !id.equals(userToFollow._id));
            userToFollow.followers = userToFollow.followers.filter(id => !id.equals(currentUser._id));
        } else {
            // Follow
            currentUser.following.push(userToFollow._id);
            userToFollow.followers.push(currentUser._id);
        }

        await currentUser.save();
        await userToFollow.save();

        res.json({ message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { bio, profile_pic } = req.body;
        const user = await User.findById(req.user._id);

        if (bio !== undefined) user.bio = bio;
        if (profile_pic !== undefined) user.profile_pic = profile_pic;

        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) return res.json([]);

        const users = await User.find({
            username: { $regex: query, $options: 'i' }
        }).select('username profile_pic bio');

        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
