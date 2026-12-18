const express = require("express")

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware")

const {
    getUserProfile, 
    updateUserProfile, 
    followUser, 
    unfollowUser, 
    getFollowers, 
    getFollowing,
    searchUsers,
    exploreUsers
} = require("../controllers/user.controller")

router.get("/search", authMiddleware, searchUsers);
router.get("/explore", authMiddleware, exploreUsers);
router.get("/:id", authMiddleware, getUserProfile)
router.put("/profile", authMiddleware, updateUserProfile)
router.post("/:id/follow", authMiddleware, followUser);
router.delete("/:id/follow", authMiddleware, unfollowUser);
router.get("/:id/followers", authMiddleware, getFollowers);
router.get("/:id/following", authMiddleware, getFollowing);


module.exports = router;