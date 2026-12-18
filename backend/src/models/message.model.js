const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({

    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true
    },

    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    messageType: {
        type: String,
        enum: ["text", "image", "video"],
        default: "text"
    },

    text: {
        type: String,
        default: "",
        trim: true
    },

    media: {
        url: {
            type: String,
            default: ""
        },
        fileId: {
            type: String,
            default: ""
        }
    },

    isRead: {
        type: Boolean,
        default: false
    },

    edited: {
    type: Boolean,
    default: false
    },

    isDeleted: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;