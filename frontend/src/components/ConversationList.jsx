import { useState, useEffect } from "react";

import { getAllConversations } from "../services/conversation.service";
import useAuth from "../hooks/useAuth";
import socket from "../services/socket.service";

function ConversationList({
    onSelectConversation,
    selectedConversationId
}) {
    const { user } = useAuth();

    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Conversations
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAllConversations();

                setConversations(response.conversations);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load conversations"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchConversations();
    }, []);

    // Update unread count in real-time
    useEffect(() => {
        const handleMessagesRead = (data) => {
            const currentUserId = String(user?.id || user?._id);

            // Only update when current user has read the messages
            if (String(data.readBy) !== currentUserId) {
                return;
            }

            setConversations((previousConversations) =>
                previousConversations.map((conversation) =>
                    String(conversation._id) === String(data.conversationId)
                        ? { ...conversation, unreadCount: 0 }
                        : conversation
                )
            );
        };

        socket.on("messages_read", handleMessagesRead);

        return () => {
            socket.off("messages_read", handleMessagesRead);
        };
    }, [user]);

    // Update conversation list in real-time
    useEffect(() => {
        const handleConversationUpdated = async () => {
            try {
                const response = await getAllConversations();

                setConversations(response.conversations);
            } catch (error) {
                console.error(
                    "Failed to update conversations:",
                    error
                );
            }
        };

        socket.on("conversation_updated", handleConversationUpdated);

        return () => {
            socket.off("conversation_updated", handleConversationUpdated);
        };
    }, []);

    // Find Other Participant
    const getOtherParticipant = (conversation) => {
        const currentUserId = String(user?.id || user?._id);

        return conversation.participants.find(
            (participant) =>
                String(participant._id) !== currentUserId
        );
    };

    // Last Message Preview
    const getLastMessage = (message) => {
        if (!message) return "Start a conversation";

        if (message.isDeleted) return "Message deleted";

        if (message.messageType === "image") {
            return message.text || "📷 Photo";
        }

        if (message.messageType === "video") {
            return message.text || "🎥 Video";
        }

        return message.text;
    };

    if (loading) {
        return (
            <p className="p-5 text-center text-gray-400">
                Loading conversations...
            </p>
        );
    }

    if (error) {
        return (
            <p className="p-5 text-center text-red-400">
                {error}
            </p>
        );
    }

    return (
       <section className="conversation-list flex h-full w-full flex-col border-r border-gray-800 bg-[#111] md:w-80">
            <div className="conversation-list-header border-b border-gray-800 p-5">
                <h2 className="text-xl font-bold text-white">
                    Messages
                </h2>
                <p>Inbox</p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">

                {conversations.length === 0 ? (
                    <p className="p-5 text-center text-gray-400">
                        No conversations yet.
                    </p>
                ) : (

                    conversations.map((conversation) => {
                        const person = getOtherParticipant(conversation);

                        if (!person) return null;

                        const isSelected =
                            selectedConversationId === conversation._id;

                        return (
                            <button
                                key={conversation._id}
                                onClick={() =>
                                    onSelectConversation(conversation)
                                }
                                className={`conversation-item flex w-full items-center gap-3 border-b border-gray-800 p-4 text-left transition ${
                                    isSelected
                                    ? "conversation-item-selected bg-blue-950"
                                        : "hover:bg-[#1c1c1c]"
                                }`}
                            >

                                <div className="conversation-avatar flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-lg font-bold text-white">

                                    {person.profilePicture?.url ? (
                                        <img
                                            src={person.profilePicture.url}
                                            alt={person.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        person.name?.charAt(0).toUpperCase()
                                    )}

                                </div>

                                <div className="min-w-0 flex-1">

                                    <h3 className="truncate font-semibold text-white">
                                        {person.name}
                                    </h3>

                                    <p className="truncate text-sm text-gray-400">
                                        {getLastMessage(
                                            conversation.lastMessage
                                        )}
                                    </p>

                                </div>

                                {conversation.unreadCount > 0 && (
                                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-bold text-white">
                                        {conversation.unreadCount}
                                    </span>
                                )}

                            </button>
                        );
                    })

                )}

            </div>

        </section>
    );
}

export default ConversationList;