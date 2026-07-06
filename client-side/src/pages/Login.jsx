import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

import '../scc/Login.css';

function Login() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { loading, error, isAuthenticated, userRole } =
        useSelector((state) => state.auth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        dispatch(clearError());
    }, [dispatch]);

    useEffect(() => {
        if (isAuthenticated && userRole) {
            if (userRole === 'ADMIN') {
                navigate('/admin-dashboard');
            } else if (userRole === 'MANAGER') {
                navigate('/manager-dashboard');
            } else {
                navigate('/employee-dashboard');
            }
        }
    }, [isAuthenticated, userRole, navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch(loginUser({ email, password }));
    };

    return (
        <div className="login-page">

            <div className="login-left">
                <div className="overlay"></div>

                <div className="left-content">
                    <h1>Manage work smarter</h1>

                    <p>
                        Plan projects, track tasks, collaborate with your team
                        and manage workflows in one powerful platform.
                    </p>

                    <div className="features">
                        <div className="feature-card">
                            <span>✔</span>
                            <p>Agile Boards</p>
                        </div>

                        <div className="feature-card">
                            <span>✔</span>
                            <p>Task Management</p>
                        </div>

                        <div className="feature-card">
                            <span>✔</span>
                            <p>Team Collaboration</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="login-right">
                <div className="login-box">

                    <div className="logo-section">
                        <div className="logo-circle">TF</div>

                        <h2>Welcome Back</h2>

                        <p>
                            Sign in to continue to your workspace
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="input-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Password</label>

                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="login-btn"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>

                    </form>
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}

export default Login;