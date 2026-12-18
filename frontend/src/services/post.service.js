import api from "./api";

// Create a new post
export const createPost = async (postData) => {
    const response = await api.post("/posts", postData);
    return response.data;
};

// Get all posts
export const getAllPosts = async () => {
    const response = await api.get("/posts");
    return response.data;
};

// Get single post
export const getSinglePost = async (postId) => {
    const response = await api.get(`/posts/${postId}`);
    return response.data;
};

// Update post
export const updatePost = async (postId, postData) => {
    const response = await api.put(`/posts/${postId}`, postData);
    return response.data;
};

// Delete post
export const deletePost = async (postId) => {
    const response = await api.delete(`/posts/${postId}`);
    return response.data;
};

// Like post
export const likePost = async (postId) => {
    const response = await api.post(`/posts/${postId}/like`);
    return response.data;
};

export const unlikePost = async (postId) => { 
    const response = await api.delete(`/posts/${postId}/like`); 
    return response.data; }; 
    
// Share Post 
export const sharePost = async (postId) => { 
    const response = await api.post(`/posts/${postId}/share`); 
    return response.data; }; 
    
export const getFeed = async () => { 
    const response = await api.get("/posts/feed"); 
    return response.data; };  

export const getExploreFeed = async () => { 
    const response = await api.get("/posts/explore"); 
    return response.data; };