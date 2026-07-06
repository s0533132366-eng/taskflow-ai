import { createContext, useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || null);
    const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || null);

    const login = async (email, password) => {
        try {
            const response = await axios.post('http://localhost:8090/auth/login', {
                email,
                password
            });
            
            const data = response.data;
            
            if (data) {
                const jwtToken = typeof data === 'string' ? data : data.token;
                const decoded = jwtDecode(jwtToken);
                
                let role = decoded.role || decoded.roles || decoded.authorities || 'EMPLOYEE';
                
                if (Array.isArray(role)) {
                    role = role[0];
                }
                
                if (role.startsWith('ROLE_')) {
                    role = role.replace('ROLE_', '');
                }
                
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userRole', role);
                
                setToken(jwtToken);
                setUserEmail(email);
                setUserRole(role);
                
                return { success: true, role: role };
            }
        } catch (error) {
            let errorMsg = 'שגיאה בתהליך ההתחברות';
            
            if (error.response?.data) {
                if (typeof error.response.data === 'string') {
                    errorMsg = error.response.data;
                } else if (error.response.data.message) {
                    errorMsg = error.response.data.message;
                } else if (error.response.data.error) {
                    errorMsg = error.response.data.error;
                }
            }
            
            return { 
                success: false, 
                message: errorMsg
            };
        }
    };

    const register = async (username, email, password) => {
        try {
            const response = await axios.post('http://localhost:8090/auth/register', {
                username,
                email,
                password
            });
            return { success: true, message: response.data };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data || 'שגיאה בתהליך ההרשמה' 
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userRole');
        setToken(null);
        setUserEmail(null);
        setUserRole(null);
    };

    return (
        <AuthContext.Provider value={{ token, userEmail, userRole, login, register, logout, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
};