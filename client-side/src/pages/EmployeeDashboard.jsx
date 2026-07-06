import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import axios from 'axios';

import '../scc/EmployeeDashboard.css';

function EmployeeDashboard() {
    const dispatch = useDispatch();

    const { token, userEmail, userName } = useSelector((state) => state.auth);

    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState('');
    const [activeView, setActiveView] = useState('tasks');
    const [selectedProject, setSelectedProject] = useState(null);

    const [searchText, setSearchText] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const savedToken = token || localStorage.getItem('token');

    const displayName =
        userName && !userName.includes('@')
            ? userName
            : userEmail?.split('@')[0];

    const config = {
        headers: {
            Authorization: `Bearer ${savedToken}`,
            'Content-Type': 'application/json'
        }
    };

    useEffect(() => {
        if (savedToken) {
            loadTasks();
        }
    }, [token]);

    const loadTasks = async () => {
        try {
            const response = await axios.get(
                'http://localhost:8090/employee/my-tasks',
                config
            );

            const priorityWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };

            const sortedTasks = response.data.sort((a, b) => {
                return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
            });

            setTasks(sortedTasks);
            setError('');
        } catch (err) {
            setError('Failed loading your tasks');
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await axios.put(
                `http://localhost:8090/tasks/update-status/${taskId}?status=${newStatus}`,
                {},
                config
            );

            setTasks(prev =>
                prev.map(task =>
                    task.id === taskId ? { ...task, status: newStatus } : task
                )
            );
        } catch (err) {
            alert('Failed updating task status');
        }
    };

    const handleOptimizeTask = async (taskToOptimize) => {
        try {
            const response = await axios.post(
                'http://localhost:8090/ai/optimize',
                taskToOptimize,
                config
            );

            setTasks(prev =>
                prev.map(task =>
                    task.id === taskToOptimize.id ? response.data : task
                )
            );
        } catch (err) {
            alert('AI optimization failed');
        }
    };

    const getPriorityClass = (priority) => {
        if (priority === 'HIGH') return 'high';
        if (priority === 'MEDIUM') return 'medium';
        return 'low';
    };

    const projects = Array.from(
        new Map(
            tasks
                .filter(task => task.project && task.project.id)
                .map(task => [task.project.id, task.project])
        ).values()
    );

    const selectedProjectTasks = selectedProject
        ? tasks.filter(task => task.project?.id === selectedProject.id)
        : [];

    const completedTasks = tasks.filter(task => task.status === 'DONE').length;
    const inProgressTasks = tasks.filter(task => task.status === 'IN_PROGRESS').length;

    const filteredTasks = tasks.filter(task => {
        const search = searchText.toLowerCase();

        const matchesSearch =
            task.title?.toLowerCase().includes(search) ||
            task.description?.toLowerCase().includes(search);

        const matchesPriority =
            priorityFilter === 'ALL' || task.priority === priorityFilter;

        const matchesStatus =
            statusFilter === 'ALL' || (task.status || 'TODO') === statusFilter;

        return matchesSearch && matchesPriority && matchesStatus;
    });

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const calendarDays = Array.from({ length: daysInMonth }, (_, index) => {
        const day = index + 1;

        const dateKey = new Date(currentYear, currentMonth, day)
            .toISOString()
            .split('T')[0];

        const dayTasks = tasks.filter(task => task.dueDate === dateKey);

        return {
            day,
            dateKey,
            tasks: dayTasks
        };
    });

    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const isSameDate = (date1, date2) => {
        return date1.toDateString() === date2.toDateString();
    };

    const notifications = [
        ...tasks
            .filter(task => {
                if (!task.dueDate || task.status === 'DONE') return false;

                const dueDate = new Date(task.dueDate);

                return isSameDate(dueDate, today) || isSameDate(dueDate, tomorrow);
            })
            .map(task => ({
                id: `deadline-${task.id}`,
                title: 'Deadline Reminder',
                text: `${task.title} is due soon`,
                type: 'deadline'
            })),

        ...tasks
            .filter(task => task.priority === 'HIGH' && task.status !== 'DONE')
            .map(task => ({
                id: `priority-${task.id}`,
                title: 'Priority Alert',
                text: `${task.title} needs attention`,
                type: 'high'
            })),

        ...tasks
            .filter(task => task.status === 'DONE')
            .slice(0, 3)
            .map(task => ({
                id: `done-${task.id}`,
                title: 'Task Completed',
                text: `${task.title} was completed`,
                type: 'done'
            })),

        {
            id: 'ai-tip',
            title: 'AI Assistant Tip',
            text: 'Use AI Assistant to improve open task descriptions',
            type: 'ai'
        }
    ];

    const renderTaskCard = (task) => (
        <div key={task.id} className="task-card">
            <div className="task-top">
                <h3>{task.title}</h3>

                <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {task.priority || 'LOW'}
                </span>
            </div>

            <p className="task-description">{task.description}</p>

            <div className="task-date">
                Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString('he-IL') : 'N/A'}
            </div>

            <div className="task-actions">
                <select
                    value={task.status || 'TODO'}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                >
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="DONE">DONE</option>
                </select>

                <button onClick={() => handleOptimizeTask(task)}>
                    Optimize AI 🤖
                </button>
            </div>
        </div>
    );

    return (
        <div className="employee-dashboard">
            <aside className="employee-sidebar">
                <div>
                    <div className="employee-logo">TASKFLOW</div>

                    <nav className="employee-menu">
                        <div
                            className={`menu-link ${activeView === 'tasks' ? 'active' : ''}`}
                            onClick={() => {
                                setActiveView('tasks');
                                setSelectedProject(null);
                            }}
                        >
                            My Tasks
                        </div>

                        <div
                            className={`menu-link ${activeView === 'projects' ? 'active' : ''}`}
                            onClick={() => {
                                setActiveView('projects');
                                setSelectedProject(null);
                            }}
                        >
                            Projects
                        </div>

                        <div
                            className={`menu-link ${activeView === 'calendar' ? 'active' : ''}`}
                            onClick={() => {
                                setActiveView('calendar');
                                setSelectedProject(null);
                            }}
                        >
                            Calendar
                        </div>

                        <div
                            className={`menu-link ${activeView === 'notifications' ? 'active' : ''}`}
                            onClick={() => {
                                setActiveView('notifications');
                                setSelectedProject(null);
                            }}
                        >
                            Notifications
                        </div>

                        <div
                            className={`menu-link ${activeView === 'ai' ? 'active' : ''}`}
                            onClick={() => {
                                setActiveView('ai');
                                setSelectedProject(null);
                            }}
                        >
                            AI Assistant
                        </div>
                    </nav>
                </div>

                <button
                    className="logout-button"
                    onClick={() => dispatch(logout())}
                >
                    Logout
                </button>
            </aside>

            <main className="employee-main">
                <div className="employee-header">
                    <div>
                        <h1>
                            {activeView === 'tasks' && 'My Workspace'}
                            {activeView === 'projects' && (selectedProject ? selectedProject.name : 'Projects')}
                            {activeView === 'calendar' && 'Calendar'}
                            {activeView === 'notifications' && 'Notifications'}
                            {activeView === 'ai' && 'AI Assistant'}
                        </h1>

                        <p>
                            Welcome back, <strong>{displayName}</strong>
                        </p>
                    </div>
                </div>

                {error && <div className="employee-error">{error}</div>}

                {activeView === 'tasks' && (
                    <>
                        <div className="employee-kpi-grid">
                            <div className="employee-kpi-card">
                                <h3>Total Tasks</h3>
                                <span>{tasks.length}</span>
                            </div>

                            <div className="employee-kpi-card">
                                <h3>Completed</h3>
                                <span>{completedTasks}</span>
                            </div>

                            <div className="employee-kpi-card">
                                <h3>In Progress</h3>
                                <span>{inProgressTasks}</span>
                            </div>
                        </div>

                        <div className="task-filters">
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />

                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                            >
                                <option value="ALL">All priorities</option>
                                <option value="HIGH">High</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="LOW">Low</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All statuses</option>
                                <option value="TODO">TODO</option>
                                <option value="IN_PROGRESS">IN PROGRESS</option>
                                <option value="DONE">DONE</option>
                            </select>
                        </div>

                        <div className="task-grid">
                            {filteredTasks.length === 0 ? (
                                <div className="empty-state">No tasks found</div>
                            ) : (
                                filteredTasks.map(task => renderTaskCard(task))
                            )}
                        </div>
                    </>
                )}

                {activeView === 'projects' && !selectedProject && (
                    <div className="projects-grid">
                        {projects.length === 0 ? (
                            <div className="empty-state">No projects assigned yet</div>
                        ) : (
                            projects.map(project => (
                                <div
                                    key={project.id}
                                    className="project-card"
                                    onClick={() => setSelectedProject(project)}
                                >
                                    <h3>{project.name}</h3>
                                    <p>{project.description || 'No project description'}</p>

                                    <span>
                                        {tasks.filter(task => task.project?.id === project.id).length} Tasks
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeView === 'projects' && selectedProject && (
                    <>
                        <button
                            className="back-button"
                            onClick={() => setSelectedProject(null)}
                        >
                            ← Back to Projects
                        </button>

                        <div className="project-title-box">
                            <h2>{selectedProject.name}</h2>
                            <p>{selectedProject.description || 'No project description'}</p>
                        </div>

                        <div className="task-grid">
                            {selectedProjectTasks.length === 0 ? (
                                <div className="empty-state">No tasks in this project</div>
                            ) : (
                                selectedProjectTasks.map(task => renderTaskCard(task))
                            )}
                        </div>
                    </>
                )}

                {activeView === 'calendar' && (
                    <div className="calendar-page">
                        <div className="calendar-header-card">
                            <h2>
                                {currentDate.toLocaleString('en-US', { month: 'long' })} {currentYear}
                            </h2>

                            <p>Your monthly task schedule</p>
                        </div>

                        <div className="calendar-board">
                            {calendarDays.map(day => (
                                <div
                                    key={day.day}
                                    className={`calendar-day ${day.tasks.length > 0 ? 'has-tasks' : ''}`}
                                >
                                    <div className="calendar-day-number">
                                        {day.day}
                                    </div>

                                    <div className="calendar-day-tasks">
                                        {day.tasks.slice(0, 2).map(task => (
                                            <div
                                                key={task.id}
                                                className={`calendar-task-dot ${getPriorityClass(task.priority)}`}
                                            >
                                                {task.title}
                                            </div>
                                        ))}

                                        {day.tasks.length > 2 && (
                                            <span className="more-tasks">
                                                +{day.tasks.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeView === 'notifications' && (
                    <div className="notifications-list">
                        {notifications.length === 0 ? (
                            <div className="empty-state">No notifications yet</div>
                        ) : (
                            notifications.map(item => (
                                <div key={item.id} className={`notification-card ${item.type}`}>
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeView === 'ai' && (
                    <div className="ai-page">
                        <div className="ai-hero-card">
                            <h2>AI Task Assistant</h2>
                            <p>
                                Improve task descriptions, clarify priorities and keep your workflow organized.
                            </p>
                        </div>

                        <div className="task-grid">
                            {tasks.length === 0 ? (
                                <div className="empty-state">
                                    No tasks available for AI optimization
                                </div>
                            ) : (
                                tasks.map(task => (
                                    <div key={task.id} className="ai-task-card">
                                        <h3>{task.title}</h3>
                                        <p>{task.description}</p>

                                        <button onClick={() => handleOptimizeTask(task)}>
                                            Optimize This Task 🤖
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default EmployeeDashboard;