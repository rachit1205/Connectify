import api from "./api";

// Save Post
export const savePost = async (postId) => {
    const response = await api.post(`/saved-posts/${postId}`);
    return response.data;
};

// Unsave Post
export const unsavePost = async (postId) => {
    const response = await api.delete(`/saved-posts/${postId}`);
    return response.data;
};

// Get Saved Posts
export const getSavedPosts = async () => {
    const response = await api.get("/saved-posts");
    return response.data;
};

// Check Saved Post
export const checkSavedPost = async (postId) => {
    const response = await api.get(`/saved-posts/${postId}/check`);
    return response.data;
};