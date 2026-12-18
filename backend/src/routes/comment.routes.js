const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    createComment,
    getComments,
    updateComment,
    deleteComment
} = require("../controllers/comment.controller");


router.post("/:id", authMiddleware, createComment);
router.get("/:id", authMiddleware, getComments);
router.put("/:id", authMiddleware, updateComment);
router.delete("/:id", authMiddleware, deleteComment);

module.exports = router;