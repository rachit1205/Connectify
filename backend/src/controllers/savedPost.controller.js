const SavedPost = require("../models/savedPost.model");
const Post = require("../models/post.model");

const savePost = async (req, res) => {
    try {
        const userId = req.user.id;
        const postId = req.params.id;

        // Check whether post exists
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Check whether post is already saved
        const alreadySaved = await SavedPost.findOne({
            user: userId,
            post: postId
        });

        if (alreadySaved) {
            return res.status(400).json({
                success: false,
                message: "Post already saved"
            });
        }

        // Save post
        await SavedPost.create({
            user: userId,
            post: postId
        });

        res.status(201).json({
            success: true,
            message: "Post saved successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to save post",
            error: error.message
        });
    }
};

const unsavePost = async (req, res) => {
    try {
        const userId = req.user.id;
        const postId = req.params.id;

        const savedPost = await SavedPost.findOneAndDelete({
            user: userId,
            post: postId
        });

        if (!savedPost) {
            return res.status(404).json({
                success: false,
                message: "Saved post not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Post removed from saved posts"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to unsave post",
            error: error.message
        });
    }
};

const getSavedPosts = async (req, res) => {
    try {
        const userId = req.user.id;

        const savedPosts = await SavedPost.find({ user: userId })
            .populate({
                path: "post",
                populate: {
                    path: "user",
                    select: "name username profilePicture"
                }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalSavedPosts: savedPosts.length,
            savedPosts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch saved posts",
            error: error.message
        });
    }
};

const checkSavedPost = async (req, res) => {
    try {
        const userId = req.user.id;
        const postId = req.params.id;

        const savedPost = await SavedPost.findOne({
            user: userId,
            post: postId
        });

        res.status(200).json({
            success: true,
            isSaved: !!savedPost
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to check saved post",
            error: error.message
        });
    }
};

module.exports = { savePost , unsavePost, getSavedPosts, checkSavedPost};