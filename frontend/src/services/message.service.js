import api from "./api";

// Send Text Message
export const sendMessage = async (messageData) => {
    const response = await api.post(
        "/messages/send",
        messageData
    );

    return response.data;
};

// Send Image / Video Message
export const sendMediaMessage = async (formData) => {
    const response = await api.post(
        "/messages/send-media",
        formData
    );

    return response.data;
};

// Get Conversation Messages
export const getMessages = async (conversationId, page = 1) => {
    const response = await api.get(
        `/messages/${conversationId}?page=${page}`
    );

    return response.data;
};