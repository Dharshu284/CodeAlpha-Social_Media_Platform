const Post = require('../models/Post');

exports.createPost = async (req, res) => {
    try {
        const { content } = req.body;
        const post = new Post({ user: req.user._id, content });
        await post.save();
        res.status(201).json(post);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'username profile_pic')
            .populate('comments.user', 'username profile_pic')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const index = post.likes.indexOf(req.user._id);
        if (index === -1) {
            post.likes.push(req.user._id);
            post.likes_count += 1;
        } else {
            post.likes.splice(index, 1);
            post.likes_count -= 1;
        }
        await post.save();
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        post.comments.push({ user: req.user._id, text });
        await post.save();

        const populatedPost = await Post.findById(post._id).populate('comments.user', 'username profile_pic').populate('user', 'username profile_pic');
        res.json(populatedPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updatePost = async (req, res) => {
    try {
        const { content } = req.body;
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        if (!post.user.equals(req.user._id)) return res.status(403).json({ error: 'Unauthorized to update this post' });

        post.content = content;
        await post.save();
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        if (!post.user.equals(req.user._id)) return res.status(403).json({ error: 'Unauthorized to delete this post' });

        await post.deleteOne();
        res.json({ message: 'Post deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getFollowingPosts = async (req, res) => {
    try {
        const user = await require('../models/User').findById(req.user._id);
        const posts = await Post.find({
            user: { $in: [...user.following, req.user._id] }
        }).populate('user', 'username profile_pic')
            .populate('comments.user', 'username profile_pic')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.savePost = async (req, res) => {
    try {
        const user = await require('../models/User').findById(req.user._id);
        const postId = req.params.id;

        const index = user.savedPosts.indexOf(postId);
        if (index === -1) {
            user.savedPosts.push(postId);
        } else {
            user.savedPosts.splice(index, 1);
        }

        await user.save();
        res.json({ message: index === -1 ? 'Post saved' : 'Post unsaved', savedPosts: user.savedPosts });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSavedPosts = async (req, res) => {
    try {
        const user = await require('../models/User').findById(req.user._id).populate({
            path: 'savedPosts',
            populate: { path: 'user', select: 'username profile_pic' }
        });
        res.json(user.savedPosts.reverse());
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
