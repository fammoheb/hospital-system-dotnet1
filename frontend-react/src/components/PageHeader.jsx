// ─────────────────────────────────────────────────────────────
// PageHeader.jsx — Reusable header bar shown at the top of every form/detail page.
// Displays the logged-in user's avatar, name, role badge, page title, and a back button.
// ─────────────────────────────────────────────────────────────

import { useNavigate } from 'react-router-dom';
import { getUserName, getRole } from '../utils/auth';
import './PageHeader.css';

// Props:
//   title     — the page title shown in the center (e.g. "Edit Doctor")
//   backTo    — the route to navigate to when Back is clicked (e.g. "/doctors")
//   backLabel — the label on the back button (e.g. "Doctors")
function PageHeader({ title, backTo, backLabel }) {
  const navigate = useNavigate(); // React Router hook to programmatically navigate

  const name = getUserName();  // full name from localStorage
  const role = getRole();      // "Admin", "Doctor", or "Patient"

  // Take the first letter of the name and capitalize it to use as the avatar initial
  const initial = name ? name.trim()[0].toUpperCase() : '?';

  return (
    <div className="page-header-bar">

      {/* Left side: user avatar circle + name + role badge */}
      <div className="page-header-user-info">
        <div className="user-avatar-circle">{initial}</div>
        <div className="user-details">
          <span className="user-display-name">{name || 'User'}</span>
          {/* Role badge gets a dynamic CSS class for color: role-admin, role-doctor, role-patient */}
          <span className={`role-badge role-${role?.toLowerCase()}`}>{role}</span>
        </div>
      </div>

      {/* Center: the page title passed as a prop */}
      <div className="page-header-title">
        <h1>{title}</h1>
      </div>

      {/* Right side: back button — only shown if a backTo route was provided */}
      <div className="page-header-actions">
        {backTo && (
          <button className="btn-back" onClick={() => navigate(backTo)}>
            ← {backLabel || 'Back'}
          </button>
        )}
      </div>
    </div>
  );
}

export default PageHeader;
