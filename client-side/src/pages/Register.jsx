import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

import '../scc/Register.css';

function Register() {

    const { register } = useContext(AuthContext);

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [agree, setAgree] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        if (!agree) {
            setError('יש לאשר את תנאי השימוש');
            return;
        }

        const result = await register(username, email, password);

        if (result.success) {

            setMessage('ההרשמה בוצעה בהצלחה! ניתן להתחבר למערכת.');

            setUsername('');
            setEmail('');
            setPassword('');

        } else {
            setError(result.message);
        }
    };

    return (
        <div className="register-page">

            {/* LEFT SIDE */}

            <div className="register-left">

                <div className="left-overlay"></div>

                <div className="left-content">

                    <h1>Build better teamwork</h1>

                    <p>
                        Organize projects, assign tasks,
                        collaborate with teams and manage workflows
                        from one smart platform.
                    </p>

                    <div className="info-cards">

                        <div className="info-card">
                            <span>📌</span>
                            <div>
                                <h3>Task Tracking</h3>
                                <p>Track every mission easily</p>
                            </div>
                        </div>

                        <div className="info-card">
                            <span>⚡</span>
                            <div>
                                <h3>Fast Workflow</h3>
                                <p>Boost productivity with automation</p>
                            </div>
                        </div>

                        <div className="info-card">
                            <span>👥</span>
                            <div>
                                <h3>Team Collaboration</h3>
                                <p>Work together in real time</p>
                            </div>
                        </div>

                    </div>

                </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="register-right">

                <div className="register-box">

                    <div className="register-header">

                        <div className="register-logo">
                            J
                        </div>

                        <h2>Create Account</h2>

                        <p>
                            Join your workspace and start managing projects
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="input-group">

                            <label>Username</label>

                            <input
                                type="text"
                                placeholder="Enter username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />

                        </div>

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
                                placeholder="Create password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <div className="password-strength">
                                <div className="strength-bar"></div>
                            </div>

                        </div>

                        <div className="checkbox-group">

                            <input
                                type="checkbox"
                                checked={agree}
                                onChange={() => setAgree(!agree)}
                            />

                            <label>
                                אני מאשר את תנאי השימוש והמדיניות
                            </label>

                        </div>

                        <button
                            type="submit"
                            className="register-btn"
                        >
                            Create Account
                        </button>

                    </form>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="success-message">
                            {message}
                        </div>
                    )}

                    <div className="bottom-text">
                        Already have an account?
                        <span> Sign in</span>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Register;