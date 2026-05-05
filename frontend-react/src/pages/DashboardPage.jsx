import { Link } from 'react-router-dom';
import { getUserName, getRole, getUserId } from '../utils/auth';
import './DashboardPage.css';

function DashboardPage() {
  const userName = getUserName();
  const role = getRole();
  const userId = getUserId();

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>Dashboard</h1>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h2>Welcome, {userName || 'Administrator'}!</h2>
            <p className="user-info"><strong>Role:</strong> {role}</p>
            <p className="user-info"><strong>User ID:</strong> {userId}</p>
          </div>

          <div className="dashboard-card">
            <h2>Quick Links</h2>
            <ul className="quick-links">
              <li><Link to="/doctors">View Doctors</Link></li>
              <li><Link to="/patients">View Patients</Link></li>
              <li><Link to="/appointments">View Appointments</Link></li>
              <li><Link to="/departments">View Departments</Link></li>
            </ul>
          </div>
        </div>

        <div className="dashboard-info">
          <p>Use the navigation menu to access different parts of the hospital management system.</p>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
