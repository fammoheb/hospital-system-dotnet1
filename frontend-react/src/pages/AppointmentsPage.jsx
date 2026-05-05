// ─────────────────────────────────────────────────────────────
// AppointmentsPage.jsx — Shows a table of appointments.
// Admin sees all. Doctors see only their appointments. Patients see only theirs.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../services/api';
import { isAdmin, isDoctor, isPatient, getDoctorEntityId, getPatientEntityId } from '../utils/auth';
import { extractArray } from '../utils/helpers';
import './ListPages.css';

function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  // fetchAppointments: fetches all appointments then filters client-side by role
  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await appointmentsAPI.getAll();
      let list = extractArray(response.data);

      // Filter appointments to only show the ones relevant to the logged-in user.
      // getDoctorEntityId/getPatientEntityId return the Doctor/Patient table ID
      // which matches the doctorId/patientId field in each appointment record.
      if (isDoctor()) {
        const entityId = getDoctorEntityId();
        if (entityId != null) {
          list = list.filter(a => (a.doctorId ?? a.DoctorId) === entityId);
        }
      } else if (isPatient()) {
        const entityId = getPatientEntityId();
        if (entityId != null) {
          list = list.filter(a => (a.patientId ?? a.PatientId) === entityId);
        }
      }
      // Admin: no filtering — they see everything

      setAppointments(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  // handleDelete: confirms then permanently deletes the appointment (Admin only)
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await appointmentsAPI.delete(id);
        // Remove from local state without re-fetching the full list
        setAppointments(appointments.filter(app => app.id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete appointment');
      }
    }
  };

  return (
    <div className="list-page">
      <div className="container">
        <div className="list-header">
          <h1>Appointments</h1>
          {/* Only Admin and Patient can schedule new appointments */}
          {(isAdmin() || isPatient()) && (
            <Link to="/appointments/new" className="btn btn-success">
              + Schedule New Appointment
            </Link>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <div className="spinner"></div>}

        {!loading && appointments.length === 0 && (
          <div className="alert alert-info">
            No appointments found.{' '}
            {(isAdmin() || isPatient()) && (
              <Link to="/appointments/new">Create one</Link>
            )}
          </div>
        )}

        {!loading && appointments.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(appointment => (
                <tr key={appointment.id}>
                  <td>{appointment.doctorName}</td>
                  <td>{appointment.patientName}</td>
                  {/* Append Z if missing so the browser parses it as UTC, then converts to local time */}
                  <td>{new Date(appointment.appointmentDate.endsWith('Z') ? appointment.appointmentDate : appointment.appointmentDate + 'Z').toLocaleString()}</td>
                  <td>
                    {/* Status badge gets a CSS class based on the status value (e.g. status-pending) */}
                    <span className={`status-badge status-${(appointment.status || '').toLowerCase()}`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td>{appointment.notes || '-'}</td>
                  <td className="actions">
                    <Link to={`/appointments/${appointment.id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(appointment.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AppointmentsPage;
