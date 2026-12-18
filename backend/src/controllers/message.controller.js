const mongoose = require("mongoose");
const { getIO } = require("../config/socket");

const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");
const imagekit = require("../config/imagekit");


const sendMessage = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { conversationId, text } = req.body;

        // Validate conversation ID
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        // Validate message text
        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message must be a non-empty string"
            });
        }

        // Find conversation
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        // Check whether user belongs to conversation
        const isParticipant = conversation.participants.some(
            (id) => id.toString() === currentUserId.toString()
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: "You are not a participant of this conversation"
            });
        }

        // Create message
        const message = await Message.create({
            conversation: conversationId,
            sender: currentUserId,
            text: text.trim()
        });

        // Update conversation timestamp
        conversation.updatedAt = new Date();
        await conversation.save();

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to send message",
            error: error.message
        });
    }
};

const getMessages = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { conversationId } = req.params;

        const page = Math.max(1, parseInt(req.query.page), 10 || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit), 10 || 10));

        const skip = (page - 1) * limit;

        // Validate conversation ID
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        // Find conversation
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        // Check participant
        const isParticipant = conversation.participants.some(
            (id) => id.toString() === currentUserId.toString()
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: "You are not a participant of this conversation"
            });
        }

        const totalMessages = await Message.countDocuments({
            conversation: conversationId
        });

        // Fetch messages
        const messages = await Message.find({
            conversation: conversationId
        })
        .populate("sender", "name username profilePicture")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit);

        messages.reverse();

        return res.status(200).json({
            success: true,
            totalMessages,
            currentPage: page,
            totalPages: Math.ceil(totalMessages / limit),
            hasMore: skip + messages.length < totalMessages,
            messages
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch messages",
            error: error.message
        });
    }
};

const sendMediaMessage = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { conversationId, text } = req.body;

        // Check file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image or video"
            });
        }

        // Validate conversation ID
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        // Find conversation
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        // Check participant
        const isParticipant = conversation.participants.some(
            (id) => id.toString() === currentUserId.toString()
        );

        if (!isParticipant) {
            return res.status(403).json({
                success: false,
                message: "You are not a participant of this conversation"
            });
        }

        // Determine message type
        const messageType = req.file.mimetype.startsWith("image/")
            ? "image"
            : "video";

        // Upload file to ImageKit
        const uploadedFile = await imagekit.upload({
            file: req.file.buffer,
            fileName: `${Date.now()}-${req.file.originalname}`,
            folder: "/connectify/messages"
        });

        // Create message in MongoDB
        const message = await Message.create({
            conversation: conversationId,
            sender: currentUserId,
            messageType,
            text: typeof text === "string" ? text.trim() : "",
            media: {
                url: uploadedFile.url,
                fileId: uploadedFile.fileId
            }
        });

        // Update conversation timestamp
        conversation.updatedAt = new Date();
        await conversation.save();

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name username profilePicture");

        // Get Socket.IO instance
        const io = getIO();
            io.to(conversationId.toString()).emit(
                "new_message",
                populatedMessage
        );

        // Update conversation list for both participants
        conversation.participants.forEach((participantId) => {
            io.to(participantId.toString()).emit("conversation_updated", {
                conversationId: conversation._id
            });
        });

        return res.status(201).json({
            success: true,
            message: "Media message sent successfully",
            data: populatedMessage
        });

    } catch (error) {
        console.log("Media upload error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to send media message",
            error: error.message
        });
    }
};

module.exports = {
    sendMessage,
    getMessages,
    sendMediaMessage
};