const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    createOrGetConversation,
    getAllConversations
} = require("../controllers/conversation.controller");

router.post("/", authMiddleware, createOrGetConversation);
router.get("/", authMiddleware, getAllConversations);

module.exports = router;