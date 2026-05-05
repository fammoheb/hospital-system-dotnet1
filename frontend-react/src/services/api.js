// ─────────────────────────────────────────────────────────────
// api.js — Central Axios configuration and all API call functions.
// Every HTTP request to the backend goes through this file.
// ─────────────────────────────────────────────────────────────

import axios from 'axios';

// The base URL of the backend API — all requests are relative to this
const API_BASE_URL = 'http://localhost:5000/api';

// Create a custom Axios instance with default settings
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json', // tell the server we're sending JSON
  },
  withCredentials: true, // IMPORTANT: this tells the browser to send the HttpOnly JWT cookie on every request
});

// Response interceptor: runs after every API response (success or error)
api.interceptors.response.use(
  // On success: just return the response unchanged
  (response) => response,

  // On error: handle specific cases before passing the error to the component
  (error) => {
    // If the server returns 401 (Unauthorized) and it's not an auth endpoint itself,
    // the JWT has expired or is invalid — clear local storage and force re-login
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/')
    ) {
      localStorage.removeItem('userRole');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('doctorEntityId');
      localStorage.removeItem('patientEntityId');
      window.location.href = '/login'; // hard redirect to login page
    }

    // Normalize the error object so every component gets a consistent shape
    const normalizedError = {
      ...error,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        error?.response?.data?.title ||
        error?.message ||
        'An error occurred while communicating with the API',
      response: error.response,
      status: error.response?.status,
    };
    return Promise.reject(normalizedError);
  }
);

// ==================== Auth API ====================
// All authentication-related endpoints

export const authAPI = {
  // POST /api/auth/login — sends email and password, returns user info + sets JWT cookie
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  // POST /api/auth/register — creates a new Doctor or Patient account
  register: (fullName, email, password, role) =>
    api.post('/auth/register', { fullName, email, password, role }),

  // POST /api/auth/logout — clears the JWT cookie on the server
  logout: () =>
    api.post('/auth/logout'),

  // GET /api/auth/users — Admin only: returns all registered users
  getUsers: () =>
    api.get('/auth/users'),

  // PUT /api/auth/change-password — changes the logged-in user's password
  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// ==================== Doctors API ====================

export const doctorsAPI = {
  // GET /api/doctors — fetch all doctors
  getAll: () => api.get('/doctors'),

  // GET /api/doctors/:id — fetch one doctor by their Doctor table ID
  getById: (id) => api.get(`/doctors/${id}`),

  // POST /api/doctors — link an existing User account to a new Doctor profile
  create: (doctorData) => api.post('/doctors', doctorData),

  // POST /api/doctors/full — Admin: create a brand new User + Doctor profile in one step
  createFull: (doctorData) => api.post('/doctors/full', doctorData),

  // PUT /api/doctors/:id — update a doctor's professional details
  update: (id, doctorData) => api.put(`/doctors/${id}`, doctorData),

  // DELETE /api/doctors/:id — permanently delete a doctor (Admin only)
  delete: (id) => api.delete(`/doctors/${id}`),
};

// ==================== Patients API ====================

export const patientsAPI = {
  // GET /api/patients — fetch all patients
  getAll: () => api.get('/patients'),

  // GET /api/patients/:id — fetch one patient by their Patient table ID
  getById: (id) => api.get(`/patients/${id}`),

  // POST /api/patients — link an existing User account to a new Patient profile
  create: (patientData) => api.post('/patients', patientData),

  // POST /api/patients/full — Admin: create a brand new User + Patient profile in one step
  createFull: (patientData) => api.post('/patients/full', patientData),

  // PUT /api/patients/:id — update a patient's medical details
  update: (id, patientData) => api.put(`/patients/${id}`, patientData),

  // DELETE /api/patients/:id — delete a patient (Admin or the patient themselves)
  delete: (id) => api.delete(`/patients/${id}`),
};

// ==================== Appointments API ====================

export const appointmentsAPI = {
  // GET /api/appointments — fetch all appointments (backend filters by role automatically)
  getAll: () => api.get('/appointments'),

  // GET /api/appointments/:id — fetch one appointment by ID
  getById: (id) => api.get(`/appointments/${id}`),

  // GET /api/appointments/doctor/:doctorId — all appointments for a specific doctor
  getByDoctor: (doctorId) => api.get(`/appointments/doctor/${doctorId}`),

  // GET /api/appointments/patient/:patientId — all appointments for a specific patient
  getByPatient: (patientId) => api.get(`/appointments/patient/${patientId}`),

  // POST /api/appointments — create/schedule a new appointment
  create: (appointmentData) => api.post('/appointments', appointmentData),

  // PUT /api/appointments/:id — update appointment date, status, or notes
  update: (id, appointmentData) => api.put(`/appointments/${id}`, appointmentData),

  // DELETE /api/appointments/:id — delete an appointment (Admin only)
  delete: (id) => api.delete(`/appointments/${id}`),
};

// ==================== Departments API ====================

export const departmentsAPI = {
  // GET /api/departments — fetch all departments
  getAll: () => api.get('/departments'),

  // GET /api/departments/:id — fetch one department by ID
  getById: (id) => api.get(`/departments/${id}`),

  // POST /api/departments — create a new department (Admin only)
  create: (departmentData) => api.post('/departments', departmentData),

  // PUT /api/departments/:id — update a department's name or description (Admin only)
  update: (id, departmentData) => api.put(`/departments/${id}`, departmentData),

  // DELETE /api/departments/:id — delete a department (Admin only)
  delete: (id) => api.delete(`/departments/${id}`),
};

export default api;
