import api from "./api";

// Get Notifications
export const getNotifications = async () => {
    const response = await api.get("/notifications");
    return response.data;
};

// Mark Notification as Read
export const markNotificationAsRead = async (notificationId) => {
    const response = await api.put(
        `/notifications/${notificationId}/read`
    );
    return response.data;
};

// Mark All Notifications as Read
export const markAllNotificationsAsRead = async () => {
    const response = await api.put("/notifications/read-all");
    return response.data;
};

// Delete Notification
export const deleteNotification = async (notificationId) => {
    const response = await api.delete(
        `/notifications/${notificationId}`
    );
    return response.data;
};