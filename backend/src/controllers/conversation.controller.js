const mongoose = require("mongoose");

const Conversation = require("../models/conversation.model");
const User = require("../models/user.model");
const Message = require("../models/message.model");

const createOrGetConversation = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { participantId } = req.body;

        // Check participant ID
        if (!participantId || !mongoose.Types.ObjectId.isValid(participantId)) {
            return res.status(400).json({
                success: false,
                message: "Valid participant ID is required"
            });
        }

        // Prevent self conversation
        if (currentUserId.toString() === participantId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot create conversation with yourself"
            });
        }

        // Check whether participant exists
        const participant = await User.findById(participantId);

        if (!participant) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check existing conversation
        let conversation = await Conversation.findOne({
            participants: {
                $all: [currentUserId, participantId]
            },
            $expr: {
                $eq: [{ $size: "$participants" }, 2]
            }
        }).populate("participants", "name username profilePicture");

        // Create conversation if not found
        if (!conversation) {
            conversation = await Conversation.create({
                participants: [currentUserId, participantId]
            });

            conversation = await Conversation.findById(conversation._id)
                .populate("participants", "name username profilePicture");
        }

        return res.status(200).json({
            success: true,
            message: "Conversation fetched successfully",
            conversation
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create conversation",
            error: error.message
        });
    }
};

const getAllConversations = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const conversations = await Conversation.find({
            participants: currentUserId
        })
        .populate("participants", "name username profilePicture")
        .sort({ updatedAt: -1 });

        const conversationsWithUnreadCount = await Promise.all( 
            conversations.map(async (conversation) => { 
                const unreadCount = await Message.countDocuments({ 
                    conversation: conversation._id, 
                    sender: { $ne: currentUserId }, 
                    isRead: false 
                }); 

                const lastMessage = await Message.findOne({
                    conversation: conversation._id
                })
                .populate("sender", "name username profilePicture")
                .sort({ createdAt: -1 });
                
                return { 
                    ...conversation.toObject(), 
                    unreadCount ,
                    lastMessage
                }; 
            }) 
        );

        return res.status(200).json({
            success: true,
            totalConversations: conversationsWithUnreadCount.length,
            conversations: conversationsWithUnreadCount
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch conversations",
            error: error.message
        });
    }
};

module.exports = {
    createOrGetConversation,
    getAllConversations
};