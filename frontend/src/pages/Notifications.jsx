import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../services/notification.service";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getNotifications();
            setNotifications(response.notifications);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load notifications"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    // Mark Single Notification as Read
    const handleMarkAsRead = async (id) => {
        try {
            await markNotificationAsRead(id);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );
        } catch (error) {
            console.error("Mark as read failed:", error);
        }
    };

    // Mark All as Read
    const handleMarkAllAsRead = async () => {
        try {
            setActionLoading(true);

            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );
        } catch (error) {
            console.error("Mark all as read failed:", error);
        } finally {
            setActionLoading(false);
        }
    };

    // Delete Notification
    const handleDelete = async (id) => {
        try {
            await deleteNotification(id);

            setNotifications((previous) =>
                previous.filter((notification) => notification._id !== id)
            );
        } catch (error) {
            console.error("Delete notification failed:", error);
        }
    };

    const getMessage = (type) => {
        switch (type) {
            case "follow":
                return "started following you";
            case "like":
                return "liked your post";
            case "comment":
                return "commented on your post";
            case "share":
                return "shared your post";
            default:
                return "interacted with you";
        }
    };

    if (loading) {
        return (
            <p className="py-10 text-center text-gray-400">
                Loading notifications...
            </p>
        );
    }

    if (error) {
        return (
            <p className="py-10 text-center text-red-500">
                {error}
            </p>
        );
    }

    return (
        <section className="mx-auto w-full max-w-2xl px-4 py-10">

            <div className="mb-8 flex items-center justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Notifications
                    </h1>

                    <p className="mt-1 text-sm text-gray-400">
                        Stay updated with your activity.
                    </p>
                </div>

                <button
                    onClick={handleMarkAllAsRead}
                    disabled={actionLoading}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {actionLoading ? "Please wait..." : "Mark all read"}
                </button>

            </div>

            {notifications.length === 0 ? (
                <p className="rounded-xl border border-gray-800 bg-[#151515] py-12 text-center text-gray-400">
                    No notifications yet.
                </p>
            ) : (

                <div className="flex flex-col gap-3">

                    {notifications.map((notification) => (

                        <article
                            key={notification._id}
                            className={`flex items-center gap-4 rounded-xl border p-4 ${
                                notification.isRead
                                    ? "border-gray-800 bg-[#151515]"
                                    : "border-blue-800 bg-blue-950/30"
                            }`}
                        >

                            <Link
                                to={
                                    notification.sender
                                        ? `/profile/${notification.sender._id}`
                                        : "#"
                                }
                                onClick={() => {
                                    if (!notification.isRead) {
                                        handleMarkAsRead(notification._id);
                                    }
                                }}
                                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-xl font-bold text-white"
                            >

                                {notification.sender?.profilePicture?.url ? (
                                    <img
                                        src={notification.sender.profilePicture.url}
                                        alt={notification.sender.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    notification.sender?.name
                                        ?.charAt(0)
                                        .toUpperCase() || "?"
                                )}

                            </Link>

                            <div className="min-w-0 flex-1">

                                <p className="text-sm text-gray-200">

                                    <span className="font-bold text-white">
                                        {notification.sender?.name || "Unknown user"}
                                    </span>{" "}

                                    {getMessage(notification.type)}

                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {new Date(notification.createdAt).toLocaleString()}
                                </p>

                                {!notification.isRead && (
                                    <button
                                        onClick={() => handleMarkAsRead(notification._id)}
                                        className="mt-2 text-xs font-semibold text-blue-400 hover:text-blue-300"
                                    >
                                        Mark as read
                                    </button>
                                )}

                            </div>

                            <button
                                onClick={() => handleDelete(notification._id)}
                                className="shrink-0 text-sm text-red-400 hover:text-red-300"
                            >
                                Delete
                            </button>

                        </article>

                    ))}

                </div>

            )}

        </section>
    );
}

export default Notifications;