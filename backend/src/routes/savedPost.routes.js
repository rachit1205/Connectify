const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    savePost,
    unsavePost,
    getSavedPosts,
    checkSavedPost
} = require("../controllers/savedPost.controller");


// Save a post

router.get("/", authMiddleware, getSavedPosts);
router.get("/:id/check", authMiddleware, checkSavedPost);
router.post("/:id", authMiddleware, savePost);
router.delete("/:id", authMiddleware, unsavePost)

module.exports = router;