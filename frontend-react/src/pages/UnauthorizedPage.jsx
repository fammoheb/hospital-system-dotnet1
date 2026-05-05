import { useNavigate } from 'react-router-dom';
import { getRole, getUserName } from '../utils/auth';
import './AuthPages.css';

function UnauthorizedPage() {
  const navigate = useNavigate();
  const role = getRole();
  const name = getUserName();

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Access Denied</h1>
        <p>You don't have permission to view this page.</p>
        <p><strong>Signed in as:</strong> {name || 'Unknown'} ({role || 'No role'})</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Home</button>
      </div>
    </div>
  );
}

export default UnauthorizedPage;
