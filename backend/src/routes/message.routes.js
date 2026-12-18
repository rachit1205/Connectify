const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const chatUpload = require("../middlewares/chatUpload.middleware");

const {
    sendMessage,
    sendMediaMessage,
    getMessages
} = require("../controllers/message.controller");

// Send text message
router.post("/send", authMiddleware, sendMessage);

// Send image/video message
router.post(
    "/send-media",
    authMiddleware,
    chatUpload.single("file"),
    sendMediaMessage
);

// Get conversation messages
router.get("/:conversationId", authMiddleware, getMessages);

module.exports = router;