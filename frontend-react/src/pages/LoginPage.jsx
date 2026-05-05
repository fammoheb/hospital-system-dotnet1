// ─────────────────────────────────────────────────────────────
// LoginPage.jsx — Allows users to log in with email and password.
// On success, stores user info in localStorage and redirects by role.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI, doctorsAPI, patientsAPI } from '../services/api';
import './AuthPages.css';

function LoginPage() {
  // formData: holds the values of the email and password input fields
  const [formData, setFormData] = useState({ email: '', password: '' });

  // loading: true while the API request is in progress (disables the button)
  const [loading, setLoading] = useState(false);

  // error: stores any error message to display to the user
  const [error, setError] = useState(null);

  // useNavigate: React Router hook to programmatically redirect after login
  const navigate = useNavigate();

  // handleChange: updates formData whenever the user types in an input field
  const handleChange = (e) => {
    const { name, value } = e.target; // name = "email" or "password", value = what was typed
    setFormData(prev => ({ ...prev, [name]: value })); // update only the changed field
    setError(null); // clear any previous error as the user corrects their input
  };

  // handleSubmit: called when the user clicks "Login"
  const handleSubmit = async (e) => {
    e.preventDefault(); // prevent the default browser form submission (page reload)
    setLoading(true);
    setError(null);

    try {
      // POST /api/auth/login — sends credentials, backend sets the HttpOnly JWT cookie
      const response = await authAPI.login(formData.email, formData.password);
      const { user } = response.data; // destructure the user object from the response

      // Store user info in localStorage so the Navbar and other pages can read it
      localStorage.setItem('userRole', user.role || '');
      localStorage.setItem('userId', String(user.id || ''));
      localStorage.setItem('userName', user.fullName || '');

      // Fetch and cache the Doctor/Patient entity ID (separate from the User ID)
      // This is needed because Doctor/Patient pages use the entity ID, not the user ID
      if (user.role === 'Doctor') {
        try {
          const res = await doctorsAPI.getAll();
          const list = Array.isArray(res.data) ? res.data : (res.data?.$values || []);
          // Find the doctor record where the userId matches the logged-in user
          const mine = list.find(d => (d.userId ?? d.UserId) === user.id);
          if (mine) localStorage.setItem('doctorEntityId', String(mine.id ?? mine.Id));
        } catch (_) { /* non-critical — page still works without it */ }
      } else if (user.role === 'Patient') {
        try {
          const res = await patientsAPI.getAll();
          const list = Array.isArray(res.data) ? res.data : (res.data?.$values || []);
          // Find the patient record where the userId matches the logged-in user
          const mine = list.find(p => (p.userId ?? p.UserId) === user.id);
          if (mine) localStorage.setItem('patientEntityId', String(mine.id ?? mine.Id));
        } catch (_) { /* non-critical */ }
      }

      // Fire a custom event so the Navbar re-reads localStorage and updates immediately
      window.dispatchEvent(new Event('authChange'));

      // Redirect to different pages based on the user's role
      if (user.role === 'Admin') navigate('/dashboard');
      else if (user.role === 'Doctor') navigate('/doctors');
      else navigate('/appointments');

    } catch (err) {
      // Show a human-readable error message if login failed
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.response?.data?.title ||
        err?.message ||
        'Login failed. Make sure the backend server is running on port 5000.';
      setError(message);
    } finally {
      setLoading(false); // re-enable the button regardless of success or failure
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Login</h1>

        {/* Show error message if login failed */}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>

          {/* Button is disabled while the API request is loading */}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
