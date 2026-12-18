const Post = require("../models/post.model");
const imagekit = require("../config/imagekit");
const Notification = require("../models/notification.model");
const User = require("../models/user.model");
const { getIO } = require("../config/socket");


// Create Post
const createPost = async (req, res) => {
    try {
        const { caption } = req.body;

        // Check whether caption or image exists
        if (!caption?.trim() && !req.file) {
            return res.status(400).json({
                success: false,
                message: "Please provide a caption or image"
            });
        }

        let imageData = {
            url: "",
            fileId: ""
        };

        // Upload image to ImageKit
        if (req.file) {
            const uploadedImage = await imagekit.upload({
                file: req.file.buffer,
                fileName: req.file.originalname,
                folder: "/connectify/posts"
            });

            imageData = {
                url: uploadedImage.url,
                fileId: uploadedImage.fileId
            };
        }

        // Save post in MongoDB
        const post = await Post.create({
            user: req.user.id,
            caption: caption || "",
            image: imageData
        });

        // Get followers of the current user
        const currentUser = await User.findById(req.user.id)
            .select("followers");

        // Populate post author details
        const populatedPost = await Post.findById(post._id)
            .populate("user", "name username profilePicture");

        // Send new post event to followers
        const io = getIO();

        currentUser.followers.forEach((followerId) => {
            io.to(followerId.toString()).emit("new_post", populatedPost);
        });

        res.status(201).json({
            success: true,
            message: "Post created successfully",
            post
        });

    } catch (error) {
        console.error("CREATE POST ERROR:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create post",
            error: error.message
        });
    }
};

// Get All Posts
const getAllPosts = async (req, res) => {
    try {
        const userId = req.user.id;

        const posts = await Post.find()
            .populate("user", "name username profilePicture")
            .sort({ createdAt: -1 });

        const formattedPosts = posts.map((post) => ({
            ...post.toObject(),

            totalLikes: post.likes.length,
            totalComments: post.comments.length,
            totalShares: post.shares.length,

            isLiked: post.likes.some(
                (id) => id.toString() === userId
            ),

            isShared: post.shares.some(
                (id) => id.toString() === userId
            )
        }));

        res.status(200).json({
            success: true,
            message: "Posts fetched successfully",
            totalPosts: formattedPosts.length,
            posts: formattedPosts,
            
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch posts",
            error: error.message
        });
    }
};

const getSinglePost = async(req,res)=>{
    try{
        const postId = req.params.id;

        const post = await Post.findById(postId).populate("user","name userame profilePicature")

        if (!post) {
            return res.status(404)({
                success: false,
                message: "Post not found"
            })
        }

        res.status(200).json({
            success: true,
            message: "Post fetched successfully",
            post
        });

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Failed to fetch post",
            error: error.message
        });
    }
}

const deletePost = async (req,res)=>{
    try{
        const postId = req.params.id;
        const userId = req.user.id;

        const post = await Post.findById(postId);

    if (!post) {
        return res.status(404).json({
            success: false,
            message: "Post not found"
        });
    }

    if (post.user.toString() !== userId) {
        return res.status(403).json({
            success: false,
            message: "You are not allowed to delete this post"
        });
    }

    if (post.image.fileId) {
        await imagekit.deleteFile(post.image.fileId);
    }

        // Delete post from MongoDB
    await Post.findByIdAndDelete(postId);

    // Get followers of post owner
    const currentUser = await User.findById(userId)
        .select("followers");

    console.log("DELETE POST CONTROLLER RUNNING");

    console.log("Post Owner:", userId);

    console.log("Followers:", currentUser?.followers);

    console.log("Followers Count:", currentUser?.followers?.length);

    // Emit post deleted event to followers
    const io = getIO();

    currentUser.followers.forEach((followerId) => {
    console.log("Sending post_deleted to:", followerId.toString());

    io.to(followerId.toString()).emit("post_deleted", {
        postId: postId.toString()
    });
});

    res.status(200).json({
        success: true,
        message: "Post deleted successfully"
    });

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Failed to delete post",
            error: error.message
        });
   }   
 }

const updatePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (post.user.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this post"
            });
        }

        if (req.body.caption !== undefined) {
            post.caption = req.body.caption;
        }

        if (req.file) {
            const uploadedImage = await imagekit.upload({
                file: req.file.buffer,
                fileName: req.file.originalname,
                folder: "/connectify/posts"
            });

            if (post.image.fileId) {
                await imagekit.deleteFile(post.image.fileId);
            }

            post.image = {
                url: uploadedImage.url,
                fileId: uploadedImage.fileId
            };
        }

        await post.save();

        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            post
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update post",
            error: error.message
        });
    }
};

const likePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (post.likes.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: "You have already liked this post"
            });
        }

        post.likes.push(userId);

        await post.save();

        if (post.user.toString() !== userId.toString()) {
            await Notification.create({
                recipient: post.user,
                sender: userId,
                type: "like",
                post: post._id
            });
        }

        res.status(200).json({
            success: true,
            message: "Post liked successfully",
            totalLikes: post.likes.length
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to like post",
            error: error.message
        });
    }
};

const unlikePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (!post.likes.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: "You have not liked this post"
            });
        }

        post.likes = post.likes.filter(
            (id) => id.toString() !== userId
        );

        await post.save();

        res.status(200).json({
            success: true,
            message: "Post unliked successfully",
            totalLikes: post.likes.length
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to unlike post",
            error: error.message
        });
    }
};

const sharePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (post.shares.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: "You have already shared this post"
            });
        }

        post.shares.push(userId);

        await post.save();

        res.status(200).json({
            success: true,
            message: "Post shared successfully",
            totalShares: post.shares.length
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to share post",
            error: error.message
        });
    }
};

const getFeed = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get logged-in user's following list
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Include own posts and followed users' posts
        const followingIds = [
            userId,
            ...user.following
        ];

        // Pagination
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        // Fetch feed posts
        const posts = await Post.find({
            user: { $in: followingIds }
        })
            .populate("user", "name username profilePicture")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPosts = await Post.countDocuments({
            user: { $in: followingIds }
        });

        const formattedPosts = posts.map(post => {
        const postObject = post.toObject();

        return {
        ...postObject,
        totalLikes: post.likes.length,
        totalComments: post.comments.length,
        totalShares: post.shares.length,
        isLiked: post.likes.some(
            id => id.toString() === userId.toString()
        ),
        isShared: post.shares.some(
            id => id.toString() === userId.toString()
        )
        };
        });

        res.status(200).json({
            success: true,
            totalPosts,
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            posts: formattedPosts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch feed",
            error: error.message
        });
    }
};

const getExploreFeed = async (req, res) => {
    try {
        const userId = req.user.id;

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const posts = await Post.find({
            
        })
            .populate("user", "name username profilePicture")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPosts = await Post.countDocuments({
            
        });

        const formattedPosts = posts.map(post => {
            const postObject = post.toObject();

            return {
                ...postObject,
                totalLikes: post.likes.length,
                totalComments: post.comments.length,
                totalShares: post.shares.length,
                isLiked: post.likes.some(
                    id => id.toString() === userId.toString()
                ),
                isShared: post.shares.some(
                    id => id.toString() === userId.toString()
                )
            };
        });

        res.status(200).json({
            success: true,
            totalPosts,
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            posts: formattedPosts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch explore feed",
            error: error.message
        });
    }
};

module.exports = {
    createPost,
    getAllPosts,
    getSinglePost,
    deletePost,
    updatePost,
    likePost,
    unlikePost,
    sharePost,
    getFeed,
    getExploreFeed
};