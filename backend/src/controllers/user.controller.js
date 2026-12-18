const User = require("../models/user.model");
const { getCurrentUser } = require("./auth.controller");
const Notification = require("../models/notification.model");

const getUserProfile = async(req, res) =>{
    try{
        const {id} = req.params;
        const user = await User.findById(id).select("-password");
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }

        res.status(200).json({
            success: true,
            message: "User profile fetched successfully",
            user
        })

    }catch(error){
        res.status(500).json({
            success:false,
            message: "Failed to fetch user profile",
            error: error.message
        });
    }
}

const updateUserProfile = async(req,res)=>{
    try{
        const userId = req.user.id;

        const {name, username, bio, profilePicture} = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            {
                name,
                username, 
                bio, 
                profilePicture
            },{
                new: true,
                runValidators:true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message:"User not Found"
            });
        }

        res.status(200).json({
            success:true,
            message: "Profile updated successfully",
            user
        })
    }catch(error){
        res.status(500).json({
            success: false,
            message: "failed to update profile",
            error: error.message
        })
    }
}

const followUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = req.params.id;

        if (currentUserId.toString() === targetUserId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself"
            });
        }

        const targetUser = await User.findById(targetUserId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Add target user to current user's following
        const followingUpdate = await User.updateOne(
            { _id: currentUserId },
            { $addToSet: { following: targetUserId } }
        );

        // Add current user to target user's followers
        await User.updateOne(
            { _id: targetUserId },
            { $addToSet: { followers: currentUserId } }
        );

        // Create notification only for a new follow
        if (followingUpdate.modifiedCount > 0) {
            await Notification.create({
                recipient: targetUserId,
                sender: currentUserId,
                type: "follow"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User followed successfully"
        });

    } catch (error) {
        console.error("Follow Controller Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to follow user",
            error: error.message
        });
    }
};

const unfollowUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = req.params.id;

        if (currentUserId === targetUserId) {
            return res.status(400).json({
                success: false,
                message: "You cannot unfollow yourself"
            });
        }

        const currentUser = await User.findById(currentUserId);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const alreadyFollowing = currentUser.following.some(
            id => id.toString() === targetUserId
        );

        if (!alreadyFollowing) {
            return res.status(400).json({
                success: false,
                message: "You are not following this user"
            });
        }

        currentUser.following = currentUser.following.filter(
            id => id.toString() !== targetUserId
        );

        targetUser.followers = targetUser.followers.filter(
            id => id.toString() !== currentUserId
        );

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({
            success: true,
            message: "User unfollowed successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to unfollow user",
            error: error.message
        });
    }
};

const getFollowers = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId)
            .populate("followers", "name username profilePicture");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Followers fetched successfully",
            followers: user.followers
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch followers",
            error: error.message
        });
    }
};

const getFollowing = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId)
            .populate("following", "name username profilePicture");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Following list fetched successfully",
            following: user.following
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch following list",
            error: error.message
        });
    }
};

const searchUsers = async (req, res) => {
    try {
        const search = req.query.search;

        if (!search || !search.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a search term"
            });
        }

        const users = await User.find({
            _id: { $ne: req.user.id },

            $or: [
                { name: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ]

        }).select("name username profilePicture bio");

        res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to search users",
            error: error.message
        });
    }
};

const exploreUsers = async (req, res) => {
    try {
        const userId = req.user.id;

        const users = await User.find({
            _id: { $ne: userId }
        })
        .select("name username profilePicture bio")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch users",
            error: error.message
        });
    }
};

module.exports = {
    getUserProfile, 
    updateUserProfile, 
    followUser, 
    unfollowUser, 
    getFollowers, 
    getFollowing,
    searchUsers,
    exploreUsers
};