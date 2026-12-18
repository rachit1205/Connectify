const express = require("express")
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const{
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} = require("../controllers/notification.controller")

router.get("/", authMiddleware, getNotifications);

router.put("/read-all", authMiddleware, markAllNotificationsAsRead);

router.put("/:id/read", authMiddleware, markNotificationAsRead);

router.delete("/:id", authMiddleware, deleteNotification);



module.exports = router;