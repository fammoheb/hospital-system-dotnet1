// ─────────────────────────────────────────────────────────────
// Navbar.jsx — The top navigation bar shown on every page.
// Shows different links based on the logged-in user's role.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';
import { isLoggedIn as checkLoggedIn, getRole, getUserName, logout } from '../utils/auth';
import { authAPI } from '../services/api';

function Navbar() {
  const navigate = useNavigate();

  // Local state — mirrors what's in localStorage so the Navbar re-renders on auth changes
  const [isLoggedIn, setIsLoggedIn] = useState(checkLoggedIn());
  const [role, setRole] = useState(getRole());
  const [userName, setUserName] = useState(getUserName());

  // useEffect: listen for auth change events (fired after login/logout)
  // so the Navbar updates without a full page reload
  useEffect(() => {
    const updateAuthState = () => {
      setIsLoggedIn(checkLoggedIn());
      setRole(getRole());
      setUserName(getUserName());
    };

    // 'storage' event fires when localStorage changes in another tab
    window.addEventListener('storage', updateAuthState);
    // 'authChange' is our custom event fired after login/register/logout in the same tab
    window.addEventListener('authChange', updateAuthState);

    // Cleanup: remove listeners when the Navbar component is removed from the DOM
    return () => {
      window.removeEventListener('storage', updateAuthState);
      window.removeEventListener('authChange', updateAuthState);
    };
  }, []);

  // handleLogout: clears the server-side cookie AND the client-side localStorage
  const handleLogout = async () => {
    try {
      await authAPI.logout(); // POST /api/auth/logout — clears the HttpOnly JWT cookie
    } catch (_) {
      // Even if the server call fails, we still clear local state
    }
    logout();              // clear localStorage keys
    setIsLoggedIn(false);  // update Navbar state immediately
    setRole(null);
    setUserName(null);
    navigate('/login');    // redirect to login page
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo / App title — clicking it goes to the home page */}
        <NavLink to="/" className="navbar-logo">
          🏥 Hospital Management
        </NavLink>

        {/* Navigation links — different links shown based on role */}
        <ul className="nav-menu">
          <li className="nav-item">
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Home
            </NavLink>
          </li>

          {/* Only show role-specific links when the user is logged in */}
          {isLoggedIn && (
            <>
              {/* Admin: sees everything */}
              {role === 'Admin' && (
                <>
                  <li className="nav-item">
                    <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Dashboard
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/doctors" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Doctors
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/patients" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Patients
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/appointments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Appointments
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/departments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Departments
                    </NavLink>
                  </li>
                </>
              )}

              {/* Doctor: sees their own profile, doctors list, appointments, departments */}
              {role === 'Doctor' && (
                <>
                  <li className="nav-item">
                    <NavLink to="/my-profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      My Profile
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/doctors" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Doctors
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/appointments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Appointments
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/departments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Departments
                    </NavLink>
                  </li>
                </>
              )}

              {/* Patient: sees their own profile, doctors list, and their appointments */}
              {role === 'Patient' && (
                <>
                  <li className="nav-item">
                    <NavLink to="/my-patient-profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      My Profile
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/doctors" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      Doctors
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/appointments" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                      My Appointments
                    </NavLink>
                  </li>
                </>
              )}
            </>
          )}
        </ul>

        {/* Right side: user info block + logout OR login/register buttons */}
        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              {/* User greeting block with name highlighted and role badge */}
              <div className="navbar-user-block">
                <span className="navbar-greeting">
                  Hi, <span className="navbar-username">{userName || 'User'}</span>
                </span>
                {/* Role badge gets a CSS class for color: navbar-role-admin, etc. */}
                {role && (
                  <span className={`navbar-role-badge navbar-role-${role.toLowerCase()}`}>
                    {role}
                  </span>
                )}
              </div>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            // Not logged in: show Login and Register buttons
            <>
              <NavLink to="/login" className="btn btn-primary">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-success">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
