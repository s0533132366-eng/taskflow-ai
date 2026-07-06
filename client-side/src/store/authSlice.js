import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async ({ email, password }, { rejectWithValue }) => {
        try {

            const response = await axios.post(
                'http://localhost:8090/auth/login',
                { email, password }
            );

            const data = response.data;

            if (data) {

                let jwtToken = '';

                if (typeof data === 'string') {
                    jwtToken = data;

                } else if (data.token) {
                    jwtToken = data.token;

                } else if (data.jwt) {
                    jwtToken = data.jwt;
                }

                const decoded = jwtDecode(jwtToken);

                let role =
                    decoded.role ||
                    decoded.roles ||
                    decoded.authorities ||
                    data.role ||
                    'EMPLOYEE';

                if (Array.isArray(role)) {
                    role = role[0];
                }

                if (role.startsWith('ROLE_')) {
                    role = role.replace('ROLE_', '');
                }

                /*
                    פה אנחנו מביאים את השם האמיתי של המשתמש
                    ולא את האימייל
                */

                let username =
                    data.username ||
                    data.name ||
                    data.fullName ||
                    decoded.username ||
                    decoded.name ||
                    decoded.fullName ||
                    decoded.userName ||
                    '';

                if (!username || username.includes('@')) {
                    username = email.split('@')[0];
                }

                localStorage.setItem('token', jwtToken);
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userRole', role);
                localStorage.setItem('userName', username);

                return {
                    token: jwtToken,
                    email,
                    role,
                    username
                };
            }

            return rejectWithValue('Login failed');

        } catch (error) {

            let errorMsg = 'Login failed';

            if (error.response?.data) {

                if (typeof error.response.data === 'string') {
                    errorMsg = error.response.data;

                } else if (error.response.data.message) {
                    errorMsg = error.response.data.message;
                }
            }

            return rejectWithValue(errorMsg);
        }
    }
);

export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async ({ username, email, password }, { rejectWithValue }) => {

        try {

            const response = await axios.post(
                'http://localhost:8090/auth/register',
                {
                    username,
                    email,
                    password
                }
            );

            return response.data;

        } catch (error) {

            return rejectWithValue(
                error.response?.data || 'Register failed'
            );
        }
    }
);

const initialState = {

    token: localStorage.getItem('token') || null,

    userEmail: localStorage.getItem('userEmail') || null,

    /*
        שם המשתמש
    */

    userName: localStorage.getItem('userName') || null,

    userRole: localStorage.getItem('userRole') || null,

    isAuthenticated: !!localStorage.getItem('token'),

    loading: false,

    error: null
};

const authSlice = createSlice({

    name: 'auth',

    initialState,

    reducers: {

        logout: (state) => {

            localStorage.removeItem('token');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userName');
            localStorage.removeItem('userRole');

            state.token = null;
            state.userEmail = null;
            state.userName = null;
            state.userRole = null;
            state.isAuthenticated = false;
            state.error = null;
        },

        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {

        builder

            .addCase(loginUser.pending, (state) => {

                state.loading = true;
                state.error = null;
            })

            .addCase(loginUser.fulfilled, (state, action) => {

                state.loading = false;

                state.token = action.payload.token;

                state.userEmail = action.payload.email;

                /*
                    שומרים את השם
                */

                state.userName = action.payload.username;

                state.userRole = action.payload.role;

                state.isAuthenticated = true;

                state.error = null;
            })

            .addCase(loginUser.rejected, (state, action) => {

                state.loading = false;

                state.error = action.payload;

                state.isAuthenticated = false;
            });
    }
});

export const { logout, clearError } = authSlice.actions;

export default authSlice.reducer;