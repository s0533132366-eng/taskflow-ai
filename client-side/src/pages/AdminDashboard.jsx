import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import axios from 'axios';

import '../scc/AdminDashboard.css';

function AdminDashboard() {
    const dispatch = useDispatch();

    const { token, userEmail, userName } = useSelector((state) => state.auth);

    const [activeView, setActiveView] = useState('dashboard');

    const [users, setUsers] = useState([]);
    const [managers, setManagers] = useState([]);

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('EMPLOYEE');
    const [managerId, setManagerId] = useState('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const savedToken = token || localStorage.getItem('token') || sessionStorage.getItem('token');

    const displayName =
        userName && !userName.includes('@')
            ? userName
            : userEmail?.split('@')[0];

    const config = {
        headers: {
            Authorization: `Bearer ${savedToken}`
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await axios.get(
                'http://localhost:8090/users/get',
                config
            );

            setUsers(response.data);

            const onlyManagers = response.data.filter(
                user => user.role === 'MANAGER'
            );

            setManagers(onlyManagers);
            setError('');
        } catch (err) {
            setError('Failed loading users');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        const finalBody = {
            username,
            email,
            password,
            role,
            managerId:
                role === 'EMPLOYEE'
                    ? parseInt(managerId) || null
                    : null
        };

        try {
            await axios.post(
                'http://localhost:8090/users',
                finalBody,
                config
            );

            setMessage('User created successfully');

            setUsername('');
            setEmail('');
            setPassword('');
            setManagerId('');

            loadUsers();
        } catch (err) {
            setError('Failed creating user');
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm('Delete this user?');

        if (!confirmDelete) return;

        try {
            await axios.delete(
                `http://localhost:8090/users/delete/${id}`,
                config
            );

            loadUsers();
        } catch (err) {
            setError('Delete failed');
        }
    };

    const getRoleClass = (role) => {
        if (role === 'ADMIN') return 'admin-role';
        if (role === 'MANAGER') return 'manager-role';
        return 'employee-role';
    };

    const adminCount = users.filter(u => u.role === 'ADMIN').length;
    const managerCount = users.filter(u => u.role === 'MANAGER').length;
    const employeeCount = users.filter(u => u.role === 'EMPLOYEE').length;

    return (
        <div className="admin-dashboard">

            <aside className="admin-sidebar">
                <div className="admin-logo">
                    TASKFLOW ADMIN
                </div>

                <nav className="admin-menu">
                    <div
                        className={`menu-item ${activeView === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveView('dashboard')}
                    >
                        Dashboard
                    </div>

                    <div
                        className={`menu-item ${activeView === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveView('users')}
                    >
                        Users
                    </div>

                    <div
                        className={`menu-item ${activeView === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActiveView('analytics')}
                    >
                        Analytics
                    </div>

                    <div
                        className={`menu-item ${activeView === 'security' ? 'active' : ''}`}
                        onClick={() => setActiveView('security')}
                    >
                        Security
                    </div>

                    <button
                        className="logout-btn"
                        onClick={() => dispatch(logout())}
                    >
                        Logout
                    </button>
                </nav>
            </aside>

            <main className="admin-main">

                <div className="admin-header">
                    <div>
                        <h1>
                            {activeView === 'dashboard' && 'Admin Control Center'}
                            {activeView === 'users' && 'User Management'}
                            {activeView === 'analytics' && 'System Analytics'}
                            {activeView === 'security' && 'Security Center'}
                        </h1>

                        <p>
                            Logged in as <strong>{displayName}</strong>
                        </p>
                    </div>

                    <div className="admin-badge">
                        Enterprise Workspace
                    </div>
                </div>

                {message && (
                    <div className="success-message">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {activeView === 'dashboard' && (
                    <>
                        <div className="admin-stats">
                            <div className="stat-box">
                                <h3>Total Users</h3>
                                <span>{users.length}</span>
                            </div>

                            <div className="stat-box">
                                <h3>Managers</h3>
                                <span>{managerCount}</span>
                            </div>

                            <div className="stat-box">
                                <h3>Employees</h3>
                                <span>{employeeCount}</span>
                            </div>
                        </div>

                        <div className="admin-card">
                            <div className="section-title">
                                System Overview
                            </div>

                            <div className="overview-grid">
                                <div className="overview-item">
                                    <h3>Admins</h3>
                                    <span>{adminCount}</span>
                                </div>

                                <div className="overview-item">
                                    <h3>Managers</h3>
                                    <span>{managerCount}</span>
                                </div>

                                <div className="overview-item">
                                    <h3>Employees</h3>
                                    <span>{employeeCount}</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeView === 'users' && (
                    <>
                        <div className="admin-card">
                            <div className="section-title">
                                Create New User
                            </div>

                            <form
                                className="admin-form"
                                onSubmit={handleSubmit}
                            >
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />

                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                >
                                    <option value="EMPLOYEE">EMPLOYEE</option>
                                    <option value="MANAGER">MANAGER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>

                                {role === 'EMPLOYEE' && (
                                    <select
                                        value={managerId}
                                        onChange={(e) => setManagerId(e.target.value)}
                                        required
                                    >
                                        <option value="">Select Manager</option>

                                        {managers.map(manager => (
                                            <option
                                                key={manager.id}
                                                value={manager.id}
                                            >
                                                {manager.username}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                <button type="submit">
                                    Create User
                                </button>
                            </form>
                        </div>

                        <div className="admin-card">
                            <div className="section-title">
                                Users Table
                            </div>

                            <div className="users-table-wrapper">
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Username</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user.id}>
                                                <td>{user.id}</td>
                                                <td>{user.username}</td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <span className={`role-badge ${getRoleClass(user.role)}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className="delete-btn"
                                                        onClick={() => handleDelete(user.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {activeView === 'analytics' && (
                    <div className="analytics-grid">
                        <div className="analytics-card">
                            <h3>Total Users</h3>
                            <span>{users.length}</span>
                        </div>

                        <div className="analytics-card admin">
                            <h3>Admins</h3>
                            <span>{adminCount}</span>
                        </div>

                        <div className="analytics-card manager">
                            <h3>Managers</h3>
                            <span>{managerCount}</span>
                        </div>

                        <div className="analytics-card employee">
                            <h3>Employees</h3>
                            <span>{employeeCount}</span>
                        </div>
                    </div>
                )}

                {activeView === 'security' && (
                    <div className="admin-card security-card">
                        <div className="section-title">
                            Security Overview
                        </div>

                        <div className="security-list">
                            <div className="security-item">
                                <strong>Authentication</strong>
                                <span>JWT token based login is active</span>
                            </div>

                            <div className="security-item">
                                <strong>Roles</strong>
                                <span>ADMIN, MANAGER and EMPLOYEE permissions enabled</span>
                            </div>

                            <div className="security-item">
                                <strong>Access Control</strong>
                                <span>Each dashboard is protected by user role</span>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminDashboard;