import api from "./api";

// Create or Get Conversation
export const createOrGetConversation = async (participantId) => {
    const response = await api.post("/conversations", {
        participantId
    });

    return response.data;
};

// Get All Conversations
export const getAllConversations = async () => {
    const response = await api.get("/conversations");

    return response.data;
};