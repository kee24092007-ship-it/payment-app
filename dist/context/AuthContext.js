import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
const AuthContext = createContext(null);
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
export const AuthProvider = ({ children, initialUser }) => {
    const [user, setUser] = useState(initialUser ?? null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        // Simulate OTP verification and user onboarding
        const simulateAuth = async () => {
            await new Promise(resolve => setTimeout(resolve, 1000));
            setIsLoading(false);
            // If no user initialized, show onboarding flow
            if (!user) {
                // Simulate OTP-based sign up
                const mockUser = {
                    id: uuidv4(),
                    name: 'Demo User',
                    email: 'demo@paymentapp.com',
                    phone: '+91 98765 43210',
                    upiId: 'demo@upi',
                    createdAt: new Date(),
                };
                setUser(mockUser);
            }
        };
        simulateAuth();
    }, [user]);
    const login = async (email, otp) => {
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        // Mock OTP verification
        if (otp.length === 6 && /^\d+$/.test(otp)) {
            const mockUser = {
                id: uuidv4(),
                name: 'Demo User',
                email,
                phone: '+91 98765 43210',
                upiId: 'demo@upi',
                createdAt: new Date(),
            };
            setUser(mockUser);
            setIsLoading(false);
        }
        else {
            setIsLoading(false);
            throw new Error('Invalid OTP');
        }
    };
    const logout = () => {
        setUser(null);
        setIsLoading(true);
    };
    const refreshUser = () => {
        setIsLoading(true);
        setUser(initialUser ?? null);
        setIsLoading(false);
    };
    return (<AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>);
};
