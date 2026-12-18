import api from "./api";

// Create Comment
export const createComment = async (postId, text) => {
    const response = await api.post(`/comments/${postId}`, {
        text
    });

    return response.data;
};

// Get Comments
export const getComments = async (postId) => {
    const response = await api.get(`/comments/${postId}`);

    return response.data;
};

// Update Comment
export const updateComment = async (commentId, text) => {
    const response = await api.put(`/comments/${commentId}`, {
        text
    });

    return response.data;
};

// Delete Comment
export const deleteComment = async (commentId) => {
    const response = await api.delete(`/comments/${commentId}`);

    return response.data;
};