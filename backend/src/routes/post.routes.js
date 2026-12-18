const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

const { createPost, getAllPosts, getSinglePost, deletePost, updatePost, likePost, unlikePost, sharePost, getFeed, getExploreFeed } = require("../controllers/post.controller");

// Create Post
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    createPost
);


router.get("/explore", authMiddleware, getExploreFeed);
router.get("/feed", authMiddleware, getFeed);
router.get("/", authMiddleware, getAllPosts);
router.get("/:id", authMiddleware, getSinglePost);
router.put("/:id", authMiddleware, upload.single("image"), updatePost);
router.delete("/:id", authMiddleware, deletePost);

router.post("/:id/like", authMiddleware, likePost);

router.delete("/:id/like", authMiddleware, unlikePost);

router.post("/:id/share", authMiddleware, sharePost);



module.exports = router;