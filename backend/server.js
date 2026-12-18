const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);


require("dotenv").config()

const imagekit = require("./src/config/imagekit");

const mongoose = require("mongoose");
const Conversation = require("./src/models/conversation.model");

const Message = require("./src/models/message.model");
const connectDB = require("./src/config/db");
const { setIO } = require("./src/config/socket");
const corsOptions = require("./src/config/cors");

const jwt = require("jsonwebtoken");

const cookieParser = require("cookie-parser");

const http = require("http");
const { Server } = require("socket.io");

const app = require("./src/app")



const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: corsOptions.origin,
        methods: ["GET", "POST"],
        credentials: true
    }
});

setIO(io);

io.use((socket, next) => {
    try {
        const cookieHeader = socket.handshake.headers.cookie || "";

        const token = cookieHeader
        .split(";")
        .map(item => item.trim())
        .find(item => item.startsWith("accessToken="))
        ?.slice("accessToken=".length);

        if (!token) {
            return next(new Error("Authentication required"));
        }

        console.log("Token received:", !!token);
        console.log("JWT secret loaded:", !!process.env.JWT_SECRET); 

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        socket.userId = decoded.id;

        next();

    } catch (error) {
        console.log("Socket authentication error:", error.message);
        next(new Error("Invalid or expired token"));
    }
});

const onlineUsers = new Map();

io.on("connection", (socket) => {

        const userId = socket.userId.toString();

        // Join personal user room
        socket.join(userId);

        console.log("User joined personal room:", userId);

        // Check whether user already has an active connection
        if (!onlineUsers.has(userId)) {
            onlineUsers.set(userId, new Set());
        }

        // Add this socket connection
        onlineUsers.get(userId).add(socket.id);

        // Send current online users to newly connected user
        socket.emit("online_users", {
            users: Array.from(onlineUsers.keys())
        });

        // Notify everyone that this user is online
        io.emit("user_status", {
            userId,
            status: "online"
        });

        console.log("User online:", userId);

        console.log("New user connected:", socket.id);

    socket.on("test_event", (data) => {
        console.log("Message received:", data);

        io.emit("server_response", {
        message: "Hello from Backend!"
        });
    });
    
   // Handle typing status before socket leaves conversation rooms
    socket.on("disconnecting", () => {
        socket.rooms.forEach((roomId) => {
            if (roomId !== socket.id) {
                socket.to(roomId).emit("user_typing", {
                    conversationId: roomId,
                    userId: socket.userId,
                    isTyping: false
                });
            }
        });
    });

    // Handle user disconnection
    socket.on("disconnect", () => {
        const userId = socket.userId.toString();

        const userSockets = onlineUsers.get(userId);

        if (userSockets) {
            userSockets.delete(socket.id);

            if (userSockets.size === 0) {
                onlineUsers.delete(userId);

                io.emit("user_status", {
                    userId,
                    status: "offline"
                });

                console.log("User offline:", userId);
            }
        }

        console.log("User disconnected:", socket.id);
    });
    socket.on("join_conversation", async (conversationId) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(conversationId)) {
                return socket.emit("socket_error", {
                    message: "Invalid conversation ID"
                });
            }

            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: socket.userId
            });

            if (!conversation) {
                return socket.emit("socket_error", {
                    message: "You are not allowed to join this conversation"
                });
            }

            socket.join(conversationId.toString());

            socket.emit("conversation_joined", {
                success: true,
                conversationId
            });

            console.log(
                `${socket.userId} joined conversation: ${conversationId}`
            );

        } catch (error) {
            socket.emit("socket_error", {
                message: "Failed to join conversation"
            });
        }
    });

    socket.on("start_typing", (data) => {
        const { conversationId } = data;

        if (!conversationId || !socket.rooms.has(conversationId.toString())) {
            return;
        }

        socket.to(conversationId.toString()).emit("user_typing", {
            conversationId,
            userId: socket.userId,
            isTyping: true
        });
    });

    socket.on("stop_typing", (data) => {
        const { conversationId } = data;

        if (!conversationId || !socket.rooms.has(conversationId.toString())) {
            return;
        }

        socket.to(conversationId.toString()).emit("user_typing", {
            conversationId,
            userId: socket.userId,
            isTyping: false
        });
    });

    socket.on("send_message", async (data) => {
        try {
            const { conversationId, text } = data;

            if (
                !mongoose.Types.ObjectId.isValid(conversationId) ||
                !text ||
                !text.trim()
            ) {
                return socket.emit("socket_error", {
                    message: "Invalid conversation ID or message"
                });
            }

            // Verify conversation membership
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: socket.userId
            });

            if (!conversation) {
                return socket.emit("socket_error", {
                    message: "You are not allowed to send messages here"
                });
            }

            // Save message in MongoDB
            const message = await Message.create({
                conversation: conversationId,
                sender: socket.userId,
                text: text.trim()
            });

            // Update conversation timestamp
            conversation.updatedAt = new Date();
            await conversation.save();

            // Get sender details
            const populatedMessage = await Message.findById(message._id)
                .populate("sender", "name username profilePicture");

            // Send message to conversation members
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

        } catch (error) {
            socket.emit("socket_error", {
                message: "Failed to send message"
            });
        }
    });

    socket.on("delete_message", async (data) => {
        try {
            const { messageId, conversationId } = data;

            // Validate IDs
            if (
                !mongoose.Types.ObjectId.isValid(messageId) ||
                !mongoose.Types.ObjectId.isValid(conversationId)
            ) {
                return socket.emit("socket_error", {
                    message: "Invalid message or conversation ID"
                });
            }

            // Check conversation membership
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: socket.userId
            });

            if (!conversation) {
                return socket.emit("socket_error", {
                    message: "You are not allowed to access this conversation"
                });
            }

            // Find only the message sent by the current user
            const message = await Message.findOne({
                _id: messageId,
                conversation: conversationId,
                sender: socket.userId,
                isDeleted: false
            });

            if (!message) {
                return socket.emit("socket_error", {
                    message: "Message not found or you cannot delete it"
                });
            }

            // Store ImageKit file ID before clearing media details
            const mediaFileId = message.media?.fileId;

            // Delete media from ImageKit
            if (mediaFileId) {
                try {
                    await imagekit.deleteFile(mediaFileId);
                } catch (error) {
                    console.log("ImageKit deletion error:", error.message);
                }
            }

            // Soft delete message in MongoDB
            message.isDeleted = true;
            message.text = "";
            message.media = {
                url: "",
                fileId: ""
            };

            await message.save();

            // Notify conversation participants
            io.to(conversationId.toString()).emit("message_deleted", {
                messageId,
                conversationId
            });

        } catch (error) {
            console.log("Delete message error:", error.message);

            socket.emit("socket_error", {
                message: "Failed to delete message"
            });
        }
    });


    socket.on("edit_message", async (data) => {
        try {
            const { messageId, conversationId, newText } = data;

            // Validate input
            if (
                !mongoose.Types.ObjectId.isValid(messageId) ||
                !mongoose.Types.ObjectId.isValid(conversationId) ||
                typeof newText !== "string" ||
                !newText.trim()
            ) {
                return socket.emit("socket_error", {
                    message: "Invalid message data"
                });
            }

            // Check conversation membership
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: socket.userId
            });

            if (!conversation) {
                return socket.emit("socket_error", {
                    message: "You are not allowed to access this conversation"
                });
            }

            // Find only the current user's message
            const message = await Message.findOne({
                _id: messageId,
                conversation: conversationId,
                sender: socket.userId,
                isDeleted: false
            });

            if (!message) {
                return socket.emit("socket_error", {
                    message: "Message not found or you cannot edit it"
                });
            }

            // Update message
            message.text = newText.trim();
            message.edited = true;

            await message.save();

            // Notify conversation participants
            io.to(conversationId.toString()).emit("message_edited", {
                messageId,
                conversationId,
                newText: message.text,
                edited: true
            });

        } catch (error) {
            console.log("Edit message error:", error.message);

            socket.emit("socket_error", {
                message: "Failed to edit message"
            });
        }
    });

    socket.on("mark_messages_read", async (data) => {
        try {
            const { conversationId } = data;

            // Validate conversation ID
            if (!mongoose.Types.ObjectId.isValid(conversationId)) {
                return socket.emit("socket_error", {
                    message: "Invalid conversation ID"
                });
            }

            // Check whether current user belongs to conversation
            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: socket.userId
            });

            if (!conversation) {
                return socket.emit("socket_error", {
                    message: "You are not allowed to access this conversation"
                });
            }

            // Mark only messages received from other users as read
            const result = await Message.updateMany(
                {
                    conversation: conversationId,
                    sender: { $ne: socket.userId },
                    isRead: false
                },
                {
                    $set: { isRead: true }
                }
            );

            // Notify conversation participants
            if (result.modifiedCount > 0) {
                io.to(conversationId.toString()).emit("messages_read", {
                    conversationId,
                    readBy: socket.userId
                });
            }

        } catch (error) {
            console.log("Mark messages read error:", error.message);

            socket.emit("socket_error", {
                message: "Failed to mark messages as read"
            });
        }
    });

});



const startServer = async()=>{
    await connectDB();

    httpServer.listen(PORT, ()=>{
        console.log(`server running on port ${PORT}`);
    })
}

startServer();