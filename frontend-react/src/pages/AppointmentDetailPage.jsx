// ─────────────────────────────────────────────────────────────
// AppointmentDetailPage.jsx — View and edit a single appointment.
// Doctors/Admin can update date, status, notes. Admin can delete.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentsAPI } from '../services/api';
import { isAdmin, isPatient } from '../utils/auth';
import { extractErrorMessage } from '../utils/helpers';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

// Maps status values to CSS class names for color-coded select styling
const STATUS_COLORS = {
  Pending: 'status-pending',
  Confirmed: 'status-confirmed',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
};

function AppointmentDetailPage() {
  // useParams: extracts the :id from the URL (e.g. /appointments/5 → id = "5")
  const { id } = useParams();
  const navigate = useNavigate();

  // formData: the editable fields of the appointment
  const [formData, setFormData] = useState({
    appointmentDate: '',
    status: '',
    notes: '',
  });

  const [appointment, setAppointment] = useState(null); // the full appointment object
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // useEffect: fetch this specific appointment when the page loads or when id changes
  useEffect(() => {
    fetchAppointment();
  }, [id]);

  // fetchAppointment: calls GET /api/appointments/:id and pre-fills the form
  const fetchAppointment = async () => {
    setLoading(true);
    try {
      const response = await appointmentsAPI.getById(id);
      setAppointment(response.data);
      // EF Core SQLite returns DateTime without 'Z', so the browser would treat it as local time.
      // Append 'Z' to force UTC parsing, then read local-time components for the datetime-local input.
      const raw = response.data.appointmentDate;
      const d = new Date(raw.endsWith('Z') ? raw : raw + 'Z');
      const localISO =
        d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0') + 'T' +
        String(d.getHours()).padStart(2, '0') + ':' +
        String(d.getMinutes()).padStart(2, '0');
      setFormData({
        appointmentDate: localISO,
        status: response.data.status,
        notes: response.data.notes || '',
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // handleChange: updates the specific changed field in formData
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: sends the updated appointment data to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // If a patient reschedules a Confirmed appointment, reset status to Pending
    const statusToSend = isPatient() && formData.status === 'Confirmed'
      ? 'Pending'
      : formData.status;

    try {
      await appointmentsAPI.update(id, {
        // Convert the local datetime string back to a full ISO 8601 string for the backend
        appointmentDate: new Date(formData.appointmentDate).toISOString(),
        status: statusToSend,
        notes: formData.notes,
      });

      setSuccess('Appointment updated successfully!');
      // Wait 1.5 seconds then redirect back to the appointments list
      setTimeout(() => navigate('/appointments'), 1500);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // handleDelete: asks for confirmation then permanently removes the appointment
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await appointmentsAPI.delete(id);
        navigate('/appointments'); // go back to the list after deletion
      } catch (err) {
        setError(extractErrorMessage(err));
      }
    }
  };

  // Show spinner while the data is loading
  if (loading) return <div className="container"><div className="spinner"></div></div>;

  // Show "not found" message if the API returned no data
  if (!appointment) {
    return (
      <div className="form-page">
        <div className="form-container">
          <PageHeader title="Appointment Not Found" backTo="/appointments" backLabel="Appointments" />
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title="Appointment Details" backTo="/appointments" backLabel="Appointments" />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          {/* Read-only section showing doctor and patient names */}
          <div className="form-section">
            <h3 className="form-section-title">Participants</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Doctor</label>
                <input type="text" value={appointment.doctorName} disabled />
              </div>
              <div className="form-group">
                <label>Patient</label>
                <input type="text" value={appointment.patientName} disabled />
              </div>
            </div>
          </div>

          {/* Editable section for date, status, and notes */}
          <div className="form-section">
            <h3 className="form-section-title">Appointment Info</h3>

            <div className="form-group">
              <label htmlFor="appointmentDate">Date &amp; Time</label>
              <input
                type="datetime-local"
                id="appointmentDate"
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              {/* Patients cannot change the status — it is managed by the doctor/admin.
                  If the appointment was Confirmed and a patient reschedules it, the backend
                  automatically resets it to Pending. */}
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                disabled={isPatient()}
                className={STATUS_COLORS[formData.status] || ''}
              >
                <option value="">Select status</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {isPatient() && formData.status === 'Confirmed' && (
                <p className="field-hint" style={{ color: '#e67e22', marginTop: '4px' }}>
                  Updating this appointment will reset its status back to Pending for doctor re-confirmation.
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add any notes..."
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/appointments')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success">
              Update Appointment
            </button>
            {/* Delete button only visible to Admin */}
            {isAdmin() && (
              <button type="button" onClick={handleDelete} className="btn btn-danger">
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default AppointmentDetailPage;
