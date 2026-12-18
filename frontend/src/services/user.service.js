import api from "./api";

// Get User Profile
export const getUserProfile = async (userId) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
};

// Update User Profile
export const updateUserProfile = async (profileData) => {
    const response = await api.put("/users/profile", profileData);
    return response.data;
};

// Follow User
export const followUser = async (userId) => {
    const response = await api.post(`/users/${userId}/follow`);
    return response.data;
};

// Unfollow User
export const unfollowUser = async (userId) => {
    const response = await api.delete(`/users/${userId}/follow`);
    return response.data;
};

// Explore Users
export const exploreUsers = async () => {
    const response = await api.get("/users/explore");
    return response.data;
};

// Get Followers
export const getFollowers = async (userId) => {
    const response = await api.get(`/users/${userId}/followers`);
    return response.data;
};

// Get Following
export const getFollowing = async (userId) => {
    const response = await api.get(`/users/${userId}/following`);
    return response.data;
};

// Search Users
export const searchUsers = async (search) => {
    const response = await api.get(
        `/users/search?search=${encodeURIComponent(search)}`
    );

    return response.data;
};