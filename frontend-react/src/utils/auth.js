// ─────────────────────────────────────────────────────────────
// auth.js — Helper functions for reading auth state from localStorage.
// After login, the backend returns user info which we store in localStorage.
// The actual authentication is handled by the HttpOnly JWT cookie the backend sets.
// ─────────────────────────────────────────────────────────────

// isLoggedIn: checks if a userRole key exists in localStorage.
// If it does, the user has previously logged in successfully.
export const isLoggedIn = () => !!localStorage.getItem('userRole');

// getRole: returns the user's role string: "Admin", "Doctor", or "Patient"
export const getRole = () => localStorage.getItem('userRole');

// getUserId: returns the User table ID as a number (used to check ownership)
export const getUserId = () => {
  const id = localStorage.getItem('userId');
  // Parse to integer so we can compare with numeric IDs from the API
  return id ? parseInt(id, 10) : null;
};

// getUserName: returns the logged-in user's full name (used in Navbar and PageHeader)
export const getUserName = () => localStorage.getItem('userName');

// isAdmin / isDoctor / isPatient: convenience booleans for role checks in JSX
export const isAdmin = () => getRole() === 'Admin';
export const isDoctor = () => getRole() === 'Doctor';
export const isPatient = () => getRole() === 'Patient';

// getDoctorEntityId: returns the Doctor table ID (NOT the User ID).
// This is the ID used in /api/doctors/:id — it's different from the login user ID.
export const getDoctorEntityId = () => {
  const id = localStorage.getItem('doctorEntityId');
  return id ? parseInt(id, 10) : null;
};

// getPatientEntityId: same concept but for the Patient table ID.
export const getPatientEntityId = () => {
  const id = localStorage.getItem('patientEntityId');
  return id ? parseInt(id, 10) : null;
};

// logout: clears all auth-related keys from localStorage.
// The actual JWT cookie is cleared by calling POST /api/auth/logout on the backend.
export const logout = () => {
  localStorage.removeItem('userRole');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('doctorEntityId');
  localStorage.removeItem('patientEntityId');
};

export default {
  isLoggedIn,
  getRole,
  getUserId,
  getUserName,
  isAdmin,
  isDoctor,
  isPatient,
  getDoctorEntityId,
  getPatientEntityId,
  logout,
};
