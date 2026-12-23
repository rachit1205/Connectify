import { useState, useEffect } from "react";

import { getMessages } from "../services/message.service";
import useAuth from "../hooks/useAuth";
import socket from "../services/socket.service";

function MessageList({ conversationId }) {
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editText, setEditText] = useState("");

    // Start Editing
    const handleEditClick = (message) => {
        setEditingMessageId(message._id);
        setEditText(message.text);
    };

    // Save Edited Message
    const handleSaveEdit = (messageId) => {
        if (!editText.trim()) return;

        socket.emit("edit_message", {
            messageId,
            conversationId,
            newText: editText.trim()
        });

        setEditingMessageId(null);
        setEditText("");
    };

    // Cancel Editing
    const handleCancelEdit = () => {
        setEditingMessageId(null);
        setEditText("");
    };

    const handleDeleteClick = (messageId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this message?"
        );

        if (!confirmDelete) return;

        socket.emit("delete_message", {
            messageId,
            conversationId
        });
    };

    const handleMessageDeleted = (data) => {
        if (String(data.conversationId) !== String(conversationId)) return;

        setMessages((previousMessages) =>
            previousMessages.map((message) =>
                String(message._id) === String(data.messageId)
                    ? {
                        ...message,
                        isDeleted: true,
                        text: "",
                        media: {
                            url: "",
                            fileId: ""
                        }
                    }
                    : message
            )
        );
    };

   
    // Fetch Messages
    useEffect(() => {
        const handleNewMessage = (message) => {
            setMessages((previousMessages) => [
                ...previousMessages,
                message
            ]);
        };

        const handleMessagesRead = (data) => {
            if (String(data.conversationId) !== String(conversationId)) {
                return;
            }

            setMessages((previousMessages) =>
                previousMessages.map((message) => {
                    const senderId = String(
                        message.sender?._id || message.sender
                    );

                    if (senderId !== String(data.readBy)) {
                        return {
                            ...message,
                            isRead: true
                        };
                    }

                    return message;
                })
            );
        };

        const handleMessageEdited = (data) => {
            if (String(data.conversationId) !== String(conversationId)) {
                return;
            }

            setMessages((previousMessages) =>
                previousMessages.map((message) =>
                    String(message._id) === String(data.messageId)
                        ? {
                            ...message,
                            text: data.newText,
                            edited: data.edited
                        }
                        : message
                )
            );
        };

        socket.on("new_message", handleNewMessage);
        socket.on("messages_read", handleMessagesRead);
        socket.on("message_edited", handleMessageEdited);
         socket.on("message_deleted", handleMessageDeleted);


        const fetchMessages = async () => {
            try {
                setLoading(true);
                setError("");
                setMessages([]);

                const response = await getMessages(conversationId);
                setMessages(response.messages);

                socket.emit("mark_messages_read", {
                    conversationId
                });
            } catch (error) {
                setError(
                    error.response?.data?.message || "Failed to load messages"
                );
            } finally {
                setLoading(false);
            }
        };

        if (conversationId) {
            fetchMessages();
        }

        return () => {
            socket.off("new_message", handleNewMessage);
            socket.off("messages_read", handleMessagesRead);
            socket.off("message_edited", handleMessageEdited);
            socket.off("message_deleted", handleMessageDeleted);
        };
    }, [conversationId]);

    if (loading) {
        return (
            <div className="message-list flex flex-1 flex-col items-center justify-center overflow-y-auto p-5">
                <p className="text-center text-gray-400">Loading messages...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="message-list flex flex-1 flex-col items-center justify-center overflow-y-auto p-5">
                <p className="text-center text-red-400">{error}</p>
            </div>
        );
    }

    return (
        <div className="message-list flex flex-1 flex-col gap-3 overflow-y-auto p-5">

            {messages.length === 0 ? (
                <p className="m-auto text-center text-gray-400">
                    No messages yet. Start your conversation!
                </p>
            ) : (
                messages.map((message) => {
                    const currentUserId = String(user?.id || user?._id);

                    const isOwnMessage =
                        String(message.sender?._id) === currentUserId;

                    return (
                        <div
                            key={message._id}
                            className={`message-row flex ${
                                isOwnMessage
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`message-bubble max-w-[75%] rounded-2xl px-4 py-3 ${
                                    isOwnMessage
                                        ? "message-bubble-own bg-blue-600 text-white"
                                        : "message-bubble-other bg-[#222] text-white"
                                }`}
                            >

                                {message.isDeleted ? (
                                    <p className="text-sm italic text-gray-300">
                                        This message was deleted.
                                    </p>
                                ) : editingMessageId === message._id ? (
                                    <div className="min-w-60">
                                        <textarea
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="w-full rounded-lg bg-gray-800 p-2 text-sm text-white outline-none"
                                            rows={3}
                                        />

                                        <div className="mt-2 flex justify-end gap-2">
                                            <button
                                                onClick={handleCancelEdit}
                                                className="text-xs text-gray-300"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                onClick={() => handleSaveEdit(message._id)}
                                                className="rounded bg-blue-500 px-3 py-1 text-xs text-white"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {message.messageType === "image" && (
                                            <img
                                                src={message.media?.url}
                                                alt="Shared image"
                                                className="mb-2 max-h-72 rounded-lg object-contain"
                                            />
                                        )}

                                        {message.messageType === "video" && (
                                            <video
                                                src={message.media?.url}
                                                controls
                                                className="mb-2 max-h-72 rounded-lg"
                                            />
                                        )}

                                        {message.text && (
                                            <p className="wrap-break-words text-sm">
                                                {message.text}
                                            </p>
                                        )}
                                    </>
                                )}

                                <p className="mt-2 text-right text-[10px] text-gray-300">
                                    {new Date(
                                        message.createdAt
                                    ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </p>

                                {isOwnMessage && !message.isDeleted && (
                                    <button
                                        onClick={() => handleEditClick(message)}
                                        className="mt-1 text-[10px] text-blue-200 hover:underline"
                                    >
                                        Edit
                                    </button>
                                )}

                                {isOwnMessage && !message.isDeleted && (
                                    <button
                                        onClick={() => handleDeleteClick(message._id)}
                                        className="ml-2 mt-1 text-[10px] text-red-400 hover:underline"
                                    >
                                        Delete
                                    </button>
                                )}

                                {message.edited && (
                                    <span className="ml-2 text-[10px] text-gray-300">
                                        Edited
                                    </span>
                                )}

                                {isOwnMessage && message.isRead && (
                                    <p className="mt-1 text-right text-[10px] font-semibold text-blue-200">
                                        Seen
                                    </p>
                                )}

                            </div>
                        </div>
                    );
                })
            )}

        </div>
    );
}

export default MessageList;