import { NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { getAllConversations } from "../services/conversation.service";
import socket from "../services/socket.service";
import {
    Compass,
    Heart,
    House,
    MessageCircle,
    Search,
    UserRound
} from "lucide-react";

function Navbar() {

    const { user } = useAuth();
    const [unreadMessages, setUnreadMessages] = useState(0);

    // Fetch total unread messages
    useEffect(() => {
        if (!user) return;

        const fetchUnreadMessages = async () => {
            try {
                const response = await getAllConversations();

                const totalUnread = response.conversations.reduce(
                    (total, conversation) =>
                        total + (conversation.unreadCount || 0),
                    0
                );

                setUnreadMessages(totalUnread);
            } catch (error) {
                console.error("Failed to fetch unread messages:", error);
            }
        };

        fetchUnreadMessages();

        socket.on("conversation_updated", fetchUnreadMessages);
        socket.on("messages_read", fetchUnreadMessages);

        return () => {
            socket.off("conversation_updated", fetchUnreadMessages);
            socket.off("messages_read", fetchUnreadMessages);
        };
    }, [user]);

    return (
        <nav className="app-nav" aria-label="Main navigation">
            <NavLink to="/" className="nav-brand" aria-label="Connectify home">
                <span className="nav-brand-mark"><Heart size={20} strokeWidth={2.5} /></span>
                <span>connectify</span>
            </NavLink>

            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`} aria-label="Home" title="Home">
                <House size={23} strokeWidth={2} /><span className="nav-link-label">Home</span>
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`} aria-label="Search" title="Search">
                <Search size={23} strokeWidth={2} /><span className="nav-link-label">Search</span>
            </NavLink>
            <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`} aria-label="Explore" title="Explore">
                <Compass size={23} strokeWidth={2} /><span className="nav-link-label">Explore</span>
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`} aria-label="Messages" title="Messages">
                <MessageCircle size={23} strokeWidth={2} /><span className="nav-link-label">Messages</span>
                {unreadMessages > 0 && <span className="nav-badge">{unreadMessages > 99 ? "99+" : unreadMessages}</span>}
            </NavLink>
            {user && (
                <>
                    <NavLink to={`/profile/${user.id || user._id}`} className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`} aria-label="Profile" title="Profile">
                        <UserRound size={23} strokeWidth={2} /><span className="nav-link-label">Profile</span>
                    </NavLink>
                </>
            )}
        </nav>
    );
}

export default Navbar;