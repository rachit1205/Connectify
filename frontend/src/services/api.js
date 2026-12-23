import axios from "axios";

const developmentApiUrl = import.meta.env.VITE_API_URL ||
    `${window.location.protocol}//${window.location.hostname}:5000/api`;

export const apiBaseUrl = import.meta.env.PROD ? "/api" : developmentApiUrl;
export const apiOrigin = new URL(apiBaseUrl, window.location.origin).origin;

const api = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true,
});

export default api;