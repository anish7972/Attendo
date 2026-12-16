import React, { createContext, useState, useEffect } from 'react';
import { loginUser } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (storedUser && token) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password, expectedRole) => {
        try {
            const response = await loginUser(username, password);
            if (response.data?.success) {
                const { token, user: authenticatedUser } = response.data;

                if (expectedRole && authenticatedUser?.role !== expectedRole) {
                    let roleMessage = `Access denied. This account cannot sign in from the ${expectedRole} portal.`;
                    if (authenticatedUser?.role === 'admin') {
                        roleMessage = 'This is an administrator account. Please use Admin Login below.';
                    } else if (authenticatedUser?.role === 'student' || authenticatedUser?.role === 'teacher') {
                        const targetTab = authenticatedUser.role === 'student' ? 'Student Login' : 'Teacher Login';
                        roleMessage = `Access denied. This account is registered as a ${authenticatedUser.role}. Please use the ${targetTab} tab.`;
                    }
                    return {
                        success: false,
                        message: roleMessage
                    };
                }

                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(authenticatedUser));
                setUser(authenticatedUser);
                return { success: true, role: authenticatedUser.role };
            }

            return {
                success: false,
                message: response.data?.message || 'Login failed'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const updateSessionUser = (updates) => {
        setUser((prev) => {
            if (!prev) return prev;
            const nextUser = { ...prev, ...updates };
            localStorage.setItem('user', JSON.stringify(nextUser));
            return nextUser;
        });
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, updateSessionUser }}>
            {children}
        </AuthContext.Provider>
    );
};
