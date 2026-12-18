
import ConversationList from "../components/ConversationList";
import ChatHeader from "../components/ChatHeader";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { useState, useEffect } from "react";
import socket from "../services/socket.service";
import { ArrowLeft, MessagesSquare } from "lucide-react";

import { useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";

function Chat() {
    const [selectedConversation, setSelectedConversation] = useState(null);
   
    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
    const [socketError, setSocketError] = useState("");
    const [showChat, setShowChat] = useState(false);
    const location = useLocation();

    const { user } = useAuth();

    useEffect(() => {
    const conversation = location.state?.conversation;

    if (conversation) {
            setSelectedConversation(conversation);
            setShowChat(true);
        }
    }, [location.state]);

    const handleSelectConversation = (conversation) => {
        setSelectedConversation(conversation);
        setShowChat(true);
    };

    useEffect(() => {
        if (!selectedConversation) return;

        setSocketError("");
         setIsOtherUserTyping(false);

        const conversationId = selectedConversation._id;

        const handleJoined = (data) => {
            console.log("Conversation room joined:", data);
        };

        const handleSocketError = (error) => {
            console.error("Socket error:", error.message);

            setSocketError(error.message || "Something went wrong.");
        };

        const handleUserTyping = (data) => {
            
            if (String(data.conversationId) !== String(conversationId)) return;
            const currentUserId = String(user?.id || user?._id);
            if (String(data.userId) === currentUserId) return;
            setIsOtherUserTyping(data.isTyping);
        };

        socket.on("conversation_joined", handleJoined);
        socket.on("socket_error", handleSocketError);
        socket.on("user_typing", handleUserTyping);

        socket.emit("join_conversation", conversationId);

        
        return () => {
            socket.off("conversation_joined", handleJoined);
            socket.off("socket_error", handleSocketError);
            socket.off("user_typing", handleUserTyping);
        };
    }, [selectedConversation]);

    // Find Other Participant
    const getOtherParticipant = () => {
        if (!selectedConversation) return null;

        const currentUserId = String(user?.id || user?._id);

        return selectedConversation.participants.find(
            (participant) =>
                String(participant._id) !== currentUserId
        );
    };

    const participant = getOtherParticipant();

    return (
        <div className="chat-shell mx-auto flex h-[calc(100vh-70px)] max-w-7xl overflow-hidden border-x border-gray-800">

            {/* Left Sidebar */}
           <div
                className={`${showChat ? "hidden" : "flex"} md:flex w-full md:w-80 shrink-0`}
            >
                    <ConversationList
                    onSelectConversation={handleSelectConversation}
                    selectedConversationId={selectedConversation?._id}
                />
            </div>

            {/* Right Chat Area */}
            <section
                className={`chat-panel ${showChat ? "flex" : "hidden"} md:flex flex-1 flex-col bg-[#0a0a0a]`}
            >

                {selectedConversation ? (
                    <>

                        <button
                            onClick={() => setShowChat(false)}
                            className="chat-back-button flex items-center gap-2 border-b border-gray-800 bg-[#111] p-3 text-white md:hidden"
                        >
                            <ArrowLeft size={20} />
                            <span>Back to Messages</span>
                        </button>

                        <ChatHeader participant={participant} />

                        <MessageList
                            
                            conversationId={selectedConversation._id}
                            
                        />

                        {socketError && (
                            <div className="chat-error mx-4 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
                                {socketError}
                                <button
                                    onClick={() => setSocketError("")}
                                    className="ml-3 font-semibold hover:text-red-300"
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        {isOtherUserTyping && (
                            <div className="chat-typing px-5 py-2 text-sm text-blue-400">
                                typing...
                            </div>
                        )}

                        <MessageInput
                            conversationId={selectedConversation._id}
                            
                        />
                    </>
                ) : (
                    <div className="chat-empty flex flex-1 items-center justify-center">
                        <div className="text-center">
                            <span className="chat-empty-icon">
                                <MessagesSquare size={27} strokeWidth={1.8} />
                            </span>
                            <h2 className="text-xl font-bold text-white">
                                Your Messages
                            </h2>

                            <p className="mt-2 text-gray-400">
                                Choose a conversation to continue.
                            </p>
                        </div>
                    </div>
                )}

            </section>

        </div>
    );
}

export default Chat;