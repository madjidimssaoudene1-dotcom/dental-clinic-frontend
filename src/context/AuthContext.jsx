import { createContext, useEffect, useMemo, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { API_ENDPOINTS } from "../api/endpoints";

// The context shares authentication data with the entire application.
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
const [user, setUser] = useState(null);
const [token, setToken] = useState(null);
const [loading, setLoading] = useState(true);

  // Restore the saved session when the application starts.
useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
    try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
    } catch {
        // Remove invalid localStorage data.
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }
    }

    setLoading(false);
}, []);

  // Sends the email and password to the backend.
const login = async (credentials) => {
    const response = await axiosInstance.post(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials,
    );

    // These names match your backend response exactly.
    const authenticatedUser = response.data.user;
    const jwtToken = response.data.token;

    // Save the session so it remains after refreshing the page.
    localStorage.setItem("token", jwtToken);
    localStorage.setItem("user", JSON.stringify(authenticatedUser));

    setToken(jwtToken);
    setUser(authenticatedUser);

    return response.data;
};

  // Removes all authentication information.
const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
};

  // A user is authenticated when both values exist.
const isAuthenticated = Boolean(user && token);

  // Memoization prevents unnecessary context updates.
const value = useMemo(
    () => ({
    user,
    token,
    loading,
    isAuthenticated,
    login,
    logout,
    }),
    [user, token, loading, isAuthenticated],
);

return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
