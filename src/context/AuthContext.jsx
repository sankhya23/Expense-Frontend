import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        verifyToken();
    }, []);

    const verifyToken = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await authAPI.verify();
            setUser(response.data.user);
            setLoading(false);
        } catch (error) {
            console.error('Token verification failed:', error);
            logout();
        }
    };

    const login = async (username, password) => {
        try {
            const response = await authAPI.login(username, password);
            const { token: newToken } = response.data;

            localStorage.setItem('token', newToken);
            setToken(newToken);

            // Verify and get user info
            const verifyResponse = await authAPI.verify();
            setUser(verifyResponse.data.user);

            return response;
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setLoading(false);
    };

    const value = {
        token,
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!token
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
