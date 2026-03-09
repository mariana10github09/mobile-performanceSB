import { createContext, useEffect, useState } from 'react';
import api from '../services/api';
import { clearAuthData, getAuthData, getPrimaryRole, storeAuthData } from '../utils/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [primaryRole, setPrimaryRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Cargar sesión al iniciar la app
    useEffect(() => {
        const loadSession = async () => {
            setIsLoading(true);
            const data = await getAuthData();
            if (data.token && data.user) {
                setToken(data.token);
                setUser(data.user);
                setPrimaryRole(getPrimaryRole(data.user.roles));
            }
            setIsLoading(false);
        };

        loadSession();
    }, []);

    const login = async (email, contrasena) => {
        try {
            const response = await api.post('/auth/login', { email, contrasena });

            const { token: jwt, user: userData } = response.data;

            setUser(userData);
            setToken(jwt);
            setPrimaryRole(getPrimaryRole(userData.roles));

            await storeAuthData(jwt, userData);

            return { success: true, role: getPrimaryRole(userData.roles) };
        } catch (error) {
            console.error("Error Login Auth Context", error);
            const message = error.response?.data?.message || 'Error de conexión. Intenta nuevamente.';
            return { success: false, error: message };
        }
    };

    const logout = async () => {
        setUser(null);
        setToken(null);
        setPrimaryRole(null);
        await clearAuthData();
    };

    return (
        <AuthContext.Provider value={{ user, token, primaryRole, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
