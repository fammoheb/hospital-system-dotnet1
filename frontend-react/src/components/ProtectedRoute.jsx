// ─────────────────────────────────────────────────────────────
// ProtectedRoute.jsx — Guards pages so only authorized users can access them.
// Used in App.jsx to wrap every page that requires login or a specific role.
// ─────────────────────────────────────────────────────────────

import { Navigate } from 'react-router-dom';
import { isLoggedIn, getRole } from '../utils/auth';

// allowedRoles: array of role strings that can access this route e.g. ["Admin", "Doctor"]
// children: the actual page component to render if the user is authorized
function ProtectedRoute({ allowedRoles = [], children }) {

  // Step 1: Check if the user is logged in at all.
  // If not, redirect them to /login (replace prevents going back with the browser button)
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  // Step 2: If allowedRoles is specified, check the user's role against the list
  if (allowedRoles && allowedRoles.length > 0) {
    const role = getRole(); // e.g. "Admin", "Doctor", "Patient"
    // If the role is not in the allowed list, redirect to the unauthorized page
    if (!role || !allowedRoles.includes(role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Step 3: User is logged in and has the correct role — render the page
  return children;
}

export default ProtectedRoute;
