// import { useContext } from 'react';
// import { AuthContext } from '../context/AuthContext';

// import '../scc/Dashboard.css';

// function Dashboard() {

//     const { userEmail, logout } = useContext(AuthContext);

//     return (

//         <div className="main-dashboard">

//             {/* SIDEBAR */}

//             <aside className="dashboard-sidebar">

//                 <div>

//                     <div className="dashboard-logo">
//                         JIRA PRO
//                     </div>

//                     <nav className="dashboard-menu">

//                         <div className="dashboard-link active">
//                             Dashboard
//                         </div>

//                         <div className="dashboard-link">
//                             Projects
//                         </div>

//                         <div className="dashboard-link">
//                             Team
//                         </div>

//                         <div className="dashboard-link">
//                             Reports
//                         </div>

//                         <div className="dashboard-link">
//                             Analytics
//                         </div>

//                     </nav>

//                 </div>

//                 <button
//                     className="dashboard-logout"
//                     onClick={logout}
//                 >
//                     Logout
//                 </button>

//             </aside>

//             {/* MAIN */}

//             <main className="dashboard-content">

//                 {/* TOPBAR */}

//                 <div className="dashboard-topbar">

//                     <div>

//                         <h1>
//                             Welcome Back 👋
//                         </h1>

//                         <p>
//                             Logged in as
//                             <strong> {userEmail}</strong>
//                         </p>

//                     </div>

//                     <div className="workspace-badge">
//                         Workspace Active
//                     </div>

//                 </div>

//                 {/* STATS */}

//                 <div className="stats-grid">

//                     <div className="stat-card">

//                         <h3>Active Projects</h3>

//                         <span>12</span>

//                     </div>

//                     <div className="stat-card">

//                         <h3>Tasks Completed</h3>

//                         <span>248</span>

//                     </div>

//                     <div className="stat-card">

//                         <h3>Team Members</h3>

//                         <span>18</span>

//                     </div>

//                     <div className="stat-card">

//                         <h3>Productivity</h3>

//                         <span>92%</span>

//                     </div>

//                 </div>

//                 {/* QUICK ACTIONS */}

//                 <div className="dashboard-section">

//                     <div className="section-header">

//                         <h2>
//                             Quick Actions
//                         </h2>

//                     </div>

//                     <div className="actions-grid">

//                         <div className="action-card">
//                             <div className="action-icon">
//                                 📁
//                             </div>

//                             <h3>Create Project</h3>

//                             <p>
//                                 Start managing a new workflow
//                             </p>
//                         </div>

//                         <div className="action-card">
//                             <div className="action-icon">
//                                 ✅
//                             </div>

//                             <h3>Create Task</h3>

//                             <p>
//                                 Assign and track tasks easily
//                             </p>
//                         </div>

//                         <div className="action-card">
//                             <div className="action-icon">
//                                 👥
//                             </div>

//                             <h3>Invite Team</h3>

//                             <p>
//                                 Collaborate with your teammates
//                             </p>
//                         </div>

//                     </div>

//                 </div>

//                 {/* RECENT ACTIVITY */}

//                 <div className="dashboard-section">

//                     <div className="section-header">

//                         <h2>
//                             Recent Activity
//                         </h2>

//                     </div>

//                     <div className="activity-list">

//                         <div className="activity-item">

//                             <div className="activity-dot"></div>

//                             <div>

//                                 <h4>
//                                     New project created
//                                 </h4>

//                                 <p>
//                                     Marketing Dashboard Project
//                                 </p>

//                             </div>

//                         </div>

//                         <div className="activity-item">

//                             <div className="activity-dot"></div>

//                             <div>

//                                 <h4>
//                                     Task completed
//                                 </h4>

//                                 <p>
//                                     Landing page redesign finished
//                                 </p>

//                             </div>

//                         </div>

//                         <div className="activity-item">

//                             <div className="activity-dot"></div>

//                             <div>

//                                 <h4>
//                                     Team member added
//                                 </h4>

//                                 <p>
//                                     Sarah joined Development Team
//                                 </p>

//                             </div>

//                         </div>

//                     </div>

//                 </div>

//             </main>

//         </div>

//     );
// }

// export default Dashboard;