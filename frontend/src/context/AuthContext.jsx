import { createContext, useState, useEffect } from "react";
import socket from "../services/socket.service";

import {
    getCurrentUser,
    loginUser,
    logoutUser
} from "../services/auth.service";

// Create Auth Context
const AuthContext = createContext();

// Create Auth Provider
export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch logged-in user when application starts
    useEffect(() => {

        const fetchUser = async () => {
            try {
                const response = await getCurrentUser();

                setUser(response.user);

            } catch (error) {
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        fetchUser();

    }, []);

    useEffect(() => {
        if (user) {
            socket.connect();

            socket.on("connect", () => {
                console.log("Socket connected:", socket.id);
            });

            socket.on("connect_error", (error) => {
                console.error("Socket connection error:", error.message);
            });
        } else {
            socket.disconnect();
        }

        return () => {
            socket.off("connect");
            socket.off("connect_error");
            socket.disconnect();
        };
    }, [user]);

    // Login Function
    const login = async (userData) => {

        const response = await loginUser(userData);

        setUser(response.user);

        return response;
    };

    // Logout Function
    const logout = async () => {

        try {
            await logoutUser();

        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;