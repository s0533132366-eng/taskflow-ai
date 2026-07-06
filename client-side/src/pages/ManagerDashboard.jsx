import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import axios from 'axios';
import ProjectAIInsights from '../components/ProjectAIInsights.jsx';
import '../scc/ManagerDashboard.css';

function ManagerDashboard() {
    const dispatch = useDispatch();
    const { token, userEmail, userName } = useSelector((state) => state.auth);

    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [assignedTasks, setAssignedTasks] = useState([]);

    const [activeView, setActiveView] = useState('dashboard');
    const [selectedProject, setSelectedProject] = useState(null);

    const [searchText, setSearchText] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [projectId, setProjectId] = useState('');
    const [dueDate, setDueDate] = useState('');

    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDesc, setNewProjectDesc] = useState('');
    const [selectedProjectForInsights, setSelectedProjectForInsights] = useState('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const savedToken = token || localStorage.getItem('token');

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
        loadEmployees();
        loadProjects();
        loadTasks();
    }, []);

    const loadEmployees = async () => {
        try {
            const response = await axios.get(
                'http://localhost:8090/manager/my-employees',
                config
            );
            setEmployees(response.data);
        } catch (err) {
            console.log(err);
        }
    };

    const loadProjects = async () => {
        try {
            const response = await axios.get(
                'http://localhost:8090/manager/my-projects',
                config
            );
            setProjects(response.data);
        } catch (err) {
            console.log(err);
        }
    };

    const loadTasks = async () => {
        try {
            const response = await axios.get(
                'http://localhost:8090/manager/assigned-tasks',
                config
            );
            setAssignedTasks(response.data);
        } catch (err) {
            console.log(err);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                'http://localhost:8090/manager/create-project',
                {
                    name: newProjectName,
                    description: newProjectDesc
                },
                config
            );

            setMessage('Project created successfully');
            setError('');
            setNewProjectName('');
            setNewProjectDesc('');
            loadProjects();
        } catch (err) {
            setError('Failed creating project');
        }
    };

    const handleAssignTask = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                'http://localhost:8090/manager/assign-task',
                {
                    title,
                    description,
                    employeeId: parseInt(employeeId),
                    projectId: parseInt(projectId),
                    dueDate
                },
                config
            );

            setMessage('Task assigned successfully');
            setError('');
            setTitle('');
            setDescription('');
            setEmployeeId('');
            setProjectId('');
            setDueDate('');

            loadTasks();
            loadProjects();
        } catch (err) {
            setError('Failed assigning task');
        }
    };

    const getProjectTasks = (id) => {
        return assignedTasks.filter(task => task.project?.id === id);
    };

    const doneTasks = assignedTasks.filter(task => task.status === 'DONE').length;
    const progressTasks = assignedTasks.filter(task => task.status === 'IN_PROGRESS').length;
    const todoTasks = assignedTasks.filter(task => !task.status || task.status === 'TODO').length;

    const completionRate = assignedTasks.length
        ? ((doneTasks / assignedTasks.length) * 100).toFixed(1)
        : 0;

    const filteredTasks = assignedTasks.filter(task => {
        const search = searchText.toLowerCase();

        const matchesSearch =
            task.title?.toLowerCase().includes(search) ||
            task.description?.toLowerCase().includes(search) ||
            task.project?.name?.toLowerCase().includes(search) ||
            task.user?.username?.toLowerCase().includes(search);

        const matchesPriority =
            priorityFilter === 'ALL' || task.priority === priorityFilter;

        const matchesStatus =
            statusFilter === 'ALL' || (task.status || 'TODO') === statusFilter;

        return matchesSearch && matchesPriority && matchesStatus;
    });

    const renderStatus = (status) => (
        <span className={`status ${status || 'TODO'}`}>
            {status || 'TODO'}
        </span>
    );

    const renderTaskFilters = () => (
        <div className="manager-task-filters">
            <input
                type="text"
                placeholder="Search tasks, projects or employees..."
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
    );

    const renderTaskTable = (tasks) => (
        <div className="dashboard-card">
            <div className="section-header">
                <h2>Task Tracking</h2>
            </div>

            {tasks.length === 0 ? (
                <div className="empty-state">No tasks found</div>
            ) : (
                <table className="task-table">
                    <thead>
                        <tr>
                            <th>Task</th>
                            <th>Project</th>
                            <th>Employee</th>
                            <th>Priority</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.map((task) => (
                            <tr key={task.id}>
                                <td>{task.title}</td>
                                <td>{task.project?.name || 'No Project'}</td>
                                <td>{task.user?.username || 'Unassigned'}</td>
                                <td>
                                    <span className={`priority-badge ${(task.priority || 'LOW').toLowerCase()}`}>
                                        {task.priority || 'LOW'}
                                    </span>
                                </td>
                                <td>{renderStatus(task.status)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <div className="sidebar-logo">TASKFLOW PRO</div>

                <button
                    className="logout-btn"
                    onClick={() => dispatch(logout())}
                >
                    Logout
                </button>

                <nav className="sidebar-menu">
                    <div
                        className={`menu-item ${activeView === 'dashboard' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveView('dashboard');
                            setSelectedProject(null);
                        }}
                    >
                        Dashboard
                    </div>

                    <div
                        className={`menu-item ${activeView === 'projects' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveView('projects');
                            setSelectedProject(null);
                        }}
                    >
                        Projects
                    </div>

                    <div
                        className={`menu-item ${activeView === 'team' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveView('team');
                            setSelectedProject(null);
                        }}
                    >
                        Team
                    </div>

                    <div
                        className={`menu-item ${activeView === 'tasks' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveView('tasks');
                            setSelectedProject(null);
                        }}
                    >
                        Tasks
                    </div>

                    <div
                        className={`menu-item ${activeView === 'analytics' ? 'active' : ''}`}
                        onClick={() => {
                            setActiveView('analytics');
                            setSelectedProject(null);
                        }}
                    >
                        Analytics
                    </div>
                </nav>
            </aside>

            <main className="dashboard-main">

                <div className="topbar">
                    <h1>
                        {activeView === 'dashboard' && 'Manager Dashboard'}
                        {activeView === 'projects' && (selectedProject ? selectedProject.name : 'Projects')}
                        {activeView === 'team' && 'Team'}
                        {activeView === 'tasks' && 'Tasks'}
                        {activeView === 'analytics' && 'Analytics'}
                    </h1>

                    <p>
                        Welcome back, <strong>{displayName}</strong>
                    </p>
                </div>

                {error && <div className="manager-error">{error}</div>}
                {message && <div className="manager-success">{message}</div>}

                {activeView === 'dashboard' && (
                    <>
                        <div className="kpi-grid">
                            <div className="kpi-card">
                                <h3>Total Employees</h3>
                                <span>{employees.length}</span>
                            </div>

                            <div className="kpi-card">
                                <h3>Total Projects</h3>
                                <span>{projects.length}</span>
                            </div>

                            <div className="kpi-card">
                                <h3>Assigned Tasks</h3>
                                <span>{assignedTasks.length}</span>
                            </div>
                        </div>

                        <div className="forms-grid">
                            <div className="dashboard-card">
                                <h2>Create Project</h2>

                                <form onSubmit={handleCreateProject}>
                                    <input
                                        type="text"
                                        placeholder="Project name"
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        required
                                    />

                                    <textarea
                                        placeholder="Project description"
                                        value={newProjectDesc}
                                        onChange={(e) => setNewProjectDesc(e.target.value)}
                                        required
                                    />

                                    <button type="submit">Create Project</button>
                                </form>
                            </div>

                            <div className="dashboard-card">
                                <h2>Assign Task</h2>

                                <form onSubmit={handleAssignTask}>
                                    <input
                                        type="text"
                                        placeholder="Task title"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                    />

                                    <textarea
                                        placeholder="Task description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        required
                                    />

                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        required
                                    />

                                    <select
                                        value={projectId}
                                        onChange={(e) => setProjectId(e.target.value)}
                                        required
                                    >
                                        <option value="">Select Project</option>

                                        {projects.map((proj) => (
                                            <option key={proj.id} value={proj.id}>
                                                {proj.name}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={employeeId}
                                        onChange={(e) => setEmployeeId(e.target.value)}
                                        required
                                    >
                                        <option value="">Select Employee</option>

                                        {employees.map((emp) => (
                                            <option key={emp.id} value={emp.id}>
                                                {emp.username}
                                            </option>
                                        ))}
                                    </select>

                                    <button type="submit">Assign Task</button>
                                </form>
                            </div>
                        </div>

                        {renderTaskTable(assignedTasks)}

                        <div className="dashboard-card ai-card">
                            <h2>AI Insights</h2>

                            <select
                                className="ai-project-select"
                                value={selectedProjectForInsights}
                                onChange={(e) => setSelectedProjectForInsights(e.target.value)}
                            >
                                <option value="">Select Project</option>

                                {projects.map((proj) => (
                                    <option key={proj.id} value={proj.id}>
                                        {proj.name}
                                    </option>
                                ))}
                            </select>

                            {selectedProjectForInsights && (
                                <ProjectAIInsights
                                    projectId={selectedProjectForInsights}
                                    token={savedToken}
                                />
                            )}
                        </div>
                    </>
                )}

                {activeView === 'projects' && !selectedProject && (
                    <div className="projects-grid">
                        {projects.length === 0 ? (
                            <div className="empty-state">No projects found</div>
                        ) : (
                            projects.map((project) => {
                                const projectTasks = getProjectTasks(project.id);

                                return (
                                    <div
                                        key={project.id}
                                        className="project-card"
                                        onClick={() => setSelectedProject(project)}
                                    >
                                        <h3>{project.name}</h3>
                                        <p>{project.description || 'No project description'}</p>

                                        <div className="project-meta">
                                            <span>{projectTasks.length} Tasks</span>
                                            <span>{projectTasks.filter(task => task.status === 'DONE').length} Done</span>
                                        </div>
                                    </div>
                                );
                            })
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

                        {renderTaskFilters()}
                        {renderTaskTable(getProjectTasks(selectedProject.id).filter(task => {
                            const search = searchText.toLowerCase();

                            const matchesSearch =
                                task.title?.toLowerCase().includes(search) ||
                                task.description?.toLowerCase().includes(search) ||
                                task.user?.username?.toLowerCase().includes(search);

                            const matchesPriority =
                                priorityFilter === 'ALL' || task.priority === priorityFilter;

                            const matchesStatus =
                                statusFilter === 'ALL' || (task.status || 'TODO') === statusFilter;

                            return matchesSearch && matchesPriority && matchesStatus;
                        }))}
                    </>
                )}

                {activeView === 'team' && (
                    <div className="team-grid">
                        {employees.length === 0 ? (
                            <div className="empty-state">No team members found</div>
                        ) : (
                            employees.map((emp) => (
                                <div key={emp.id} className="team-card">
                                    <div className="team-avatar">
                                        {emp.username?.charAt(0).toUpperCase()}
                                    </div>

                                    <div>
                                        <h3>{emp.username}</h3>
                                        <p>{emp.email}</p>
                                    </div>

                                    <span className="team-badge">Employee</span>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeView === 'tasks' && (
                    <>
                        <div className="task-filter-header">
                            <h2>All Assigned Tasks</h2>
                            <span>{filteredTasks.length} Tasks</span>
                        </div>

                        {renderTaskFilters()}
                        {renderTaskTable(filteredTasks)}
                    </>
                )}

                {activeView === 'analytics' && (
                    <div className="analytics-grid">
                        <div className="analytics-card-large">
                            <h2>Task Completion</h2>

                            <div
                                className="manager-progress-circle"
                                style={{ '--progress': `${completionRate}%` }}
                            >
                                <div>
                                    <strong>{completionRate}%</strong>
                                    <span>Complete</span>
                                </div>
                            </div>
                        </div>

                        <div className="analytics-card-large">
                            <h2>Status Overview</h2>

                            <div className="analytics-row done">
                                <span>Done</span>
                                <strong>{doneTasks}</strong>
                            </div>

                            <div className="analytics-row progress">
                                <span>In Progress</span>
                                <strong>{progressTasks}</strong>
                            </div>

                            <div className="analytics-row todo">
                                <span>TODO</span>
                                <strong>{todoTasks}</strong>
                            </div>
                        </div>

                        <div className="analytics-card-large">
                            <h2>Workspace Summary</h2>

                            <div className="summary-line">
                                <span>Employees</span>
                                <strong>{employees.length}</strong>
                            </div>

                            <div className="summary-line">
                                <span>Projects</span>
                                <strong>{projects.length}</strong>
                            </div>

                            <div className="summary-line">
                                <span>Tasks</span>
                                <strong>{assignedTasks.length}</strong>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}

export default ManagerDashboard;