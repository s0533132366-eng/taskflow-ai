import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ManagerDashboard from './pages/ManagerDashboard';

function App() {
  const { isAuthenticated, userRole } = useSelector((state) => state.auth);

  const getDefaultRoute = () => {
    if (userRole === 'ADMIN') return "/admin-dashboard";
    if (userRole === 'MANAGER') return "/manager-dashboard";
    return "/employee-dashboard";
  };

  return (
    <Router>
      <div style={{ direction: 'rtl', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
    
        <Routes>
          <Route 
            path="/login" 
            element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} 
          />
          <Route 
            path="/admin-dashboard" 
            element={isAuthenticated && userRole === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/manager-dashboard" 
            element={isAuthenticated && userRole === 'MANAGER' ? <ManagerDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/employee-dashboard" 
            element={isAuthenticated && userRole === 'EMPLOYEE' ? <EmployeeDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="*" 
            element={<Navigate to={isAuthenticated ? getDefaultRoute() : "/login"} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;