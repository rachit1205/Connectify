const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    caption: {
        type: String,
        trim: true,
        maxlength: 2200
    },

    image: {
        url: {
            type: String,
            default: ""
        },
        fileId: {
            type: String,
            default: ""
        }
    },

    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    comments: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Comment"
        }
    ],

    shares:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    ]

}, { timestamps: true });

const Post = mongoose.model("Post", postSchema);

module.exports = Post;