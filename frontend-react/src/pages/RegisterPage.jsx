// ─────────────────────────────────────────────────────────────
// RegisterPage.jsx — Allows new users to create an account.
// Supports Doctor and Patient roles (Admin can only be created via database seeding).
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI, doctorsAPI, patientsAPI } from '../services/api';
import './AuthPages.css';

function RegisterPage() {
  // formData: holds all input field values
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '', // second password field to confirm user didn't mistype
    role: 'Patient',     // default role is Patient
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // handleChange: updates the specific field in formData that the user typed in
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null); // clear error as user types corrections
  };

  // handleSubmit: validates input then calls the registration API
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop browser from refreshing the page
    setLoading(true);
    setError(null);

    // Client-side validation: check passwords match before hitting the server
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    // Client-side validation: enforce minimum password length
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      setLoading(false);
      return;
    }

    try {
      // POST /api/auth/register — creates the user account and JWT cookie
      const response = await authAPI.register(
        formData.fullName,
        formData.email,
        formData.password,
        formData.role
      );
      const { user } = response.data;

      // Save user info to localStorage for the Navbar and other pages to use
      localStorage.setItem('userRole', user.role || '');
      localStorage.setItem('userId', String(user.id || ''));
      localStorage.setItem('userName', user.fullName || '');

      // Cache the entity ID (Doctor/Patient table ID) after registration
      if (user.role === 'Doctor') {
        try {
          const res = await doctorsAPI.getAll();
          const list = Array.isArray(res.data) ? res.data : (res.data?.$values || []);
          const mine = list.find(d => (d.userId ?? d.UserId) === user.id);
          if (mine) localStorage.setItem('doctorEntityId', String(mine.id ?? mine.Id));
        } catch (_) { /* non-critical */ }
      } else if (user.role === 'Patient') {
        try {
          const res = await patientsAPI.getAll();
          const list = Array.isArray(res.data) ? res.data : (res.data?.$values || []);
          const mine = list.find(p => (p.userId ?? p.UserId) === user.id);
          if (mine) localStorage.setItem('patientEntityId', String(mine.id ?? mine.Id));
        } catch (_) { /* non-critical */ }
      }

      // Notify the Navbar that auth state has changed so it re-renders
      window.dispatchEvent(new Event('authChange'));

      // Redirect based on role after successful registration
      if (user.role === 'Admin') navigate('/dashboard');
      else if (user.role === 'Doctor') navigate('/doctors');
      else navigate('/appointments');

    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        err?.response?.data?.title ||
        err?.message ||
        'Registration failed. Make sure the backend server is running on port 5000.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Register</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />
          </div>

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
              placeholder="Enter password (min 8 characters)"
            />
          </div>

          {/* Confirm password field — checked client-side before submitting */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Re-enter your password"
            />
          </div>

          {/* Role selector — Admin is not available here, only Doctor and Patient */}
          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="Patient">Patient</option>
              <option value="Doctor">Doctor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-success btn-block" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
