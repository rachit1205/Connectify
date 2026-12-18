const Comment = require("../models/comment.model");
const Post = require("../models/post.model");
const Notification = require("../models/notification.model");


const createComment = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty"
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comment = await Comment.create({
            post: postId,
            user: userId,
            text: text
        });

        post.comments.push(comment._id);
        await post.save();

        if (post.user.toString() !== userId.toString()) {
            await Notification.create({
                recipient: post.user,
                sender: userId,
                type: "comment",
                post: post._id
            });
        }

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add comment",
            error: error.message
        });
    }
};

const getComments = async (req, res) => {
    try {
        const postId = req.params.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const comments = await Comment.find({ post: postId })
            .populate("user", "name username profilePicture")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalComments: comments.length,
            comments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch comments",
            error: error.message
        });
    }
};

const updateComment = async (req, res) => {
    try {
        const commentId = req.params.id;
        const userId = req.user.id;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty"
            });
        }

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (comment.user.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot edit this comment"
            });
        }

        comment.text = text;

        await comment.save();

        res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            comment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update comment",
            error: error.message
        });
    }
};

const deleteComment = async (req, res) => {
    try {
        const commentId = req.params.id;
        const userId = req.user.id;

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (comment.user.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this comment"
            });
        }

        await Comment.findByIdAndDelete(commentId);

        await Post.findByIdAndUpdate(comment.post, {
            $pull: { comments: comment._id }
        });

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete comment",
            error: error.message
        });
    }
};

module.exports = {
    createComment,
    getComments,
    updateComment,
    deleteComment
};