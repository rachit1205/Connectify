const express = require("express");

const authMiddleware = require("./middlewares/auth.middleware")

const app = express()

const cors = require("cors");
const corsOptions = require("./config/cors");

const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth.routes")

const userRouter = require("./routes/user.routes")

const postRoutes = require("./routes/post.routes");

const commentRoutes = require("./routes/comment.routes");

const notificationRoutes = require("./routes/notification.routes")

const savedPostRoutes = require("./routes/savedPost.routes");

const conversationRoutes = require("./routes/conversation.routes");

const messageRoutes = require("./routes/message.routes");

app.use(express.json())
app.use(cookieParser());
app.use(cors(corsOptions));

app.use("/api/users", userRouter)

app.use("/api/auth", authRoutes)

app.use("/api/posts", postRoutes);

app.use("/api/comments", commentRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/saved-posts", savedPostRoutes);

app.use("/api/conversations", conversationRoutes);

app.use("/api/messages", messageRoutes);

app.get("/", (req, res)=>{
    res.status(200).json({
        success:true, 
        message: "welcome to Connectify Backend!"
    })
})

app.get("/api/auth/test", authMiddleware, (req,res)=>{
    res.status(200).json({
        success:true,
        messagee: "you are authenticated!",
        user: req.user
    })
})

module.exports = app;