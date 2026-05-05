// ─────────────────────────────────────────────────────────────
// CreateAppointmentPage.jsx — Form to schedule a new appointment.
// Admin can pick any doctor and patient.
// Patient automatically gets their own record pre-selected.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentsAPI, doctorsAPI, patientsAPI } from '../services/api';
import { isAdmin, isPatient, getPatientEntityId, getUserId } from '../utils/auth';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function CreateAppointmentPage() {
  // formData: holds all the appointment form field values
  const [formData, setFormData] = useState({
    doctorId: '',
    patientId: '',
    appointmentDate: '',
    notes: '',
  });

  const [doctors, setDoctors] = useState([]);     // list of all doctors for the dropdown
  const [patients, setPatients] = useState([]);   // list of all patients for Admin's dropdown
  const [myPatient, setMyPatient] = useState(null); // the logged-in patient's own record (if role=Patient)
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null); // error from loading doctors/patients
  const [error, setError] = useState(null);           // error from submitting the form
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  // useEffect: load doctors and patients when the page first opens
  useEffect(() => {
    fetchData();
  }, []);

  // fetchData: fetches all doctors and patients in parallel using Promise.all
  const fetchData = async () => {
    try {
      // Run both API calls simultaneously for better performance
      const [doctorsRes, patientsRes] = await Promise.all([
        doctorsAPI.getAll(),
        patientsAPI.getAll(),
      ]);

      // Handle both plain arrays and .NET $values format
      const docs = Array.isArray(doctorsRes.data) ? doctorsRes.data : doctorsRes.data?.$values || [];
      const pats = Array.isArray(patientsRes.data) ? patientsRes.data : patientsRes.data?.$values || [];

      setDoctors(docs);
      setPatients(pats);

      // If the user is a Patient, auto-select their own patient record
      if (isPatient()) {
        const cachedId = getPatientEntityId(); // check if already cached from login
        const uid = getUserId();               // the logged-in user's User ID

        let found = null;

        // Step 1: Try to find the patient record using the cached entity ID
        if (cachedId != null) {
          found = pats.find(p => String(p.id) === String(cachedId));
        }

        // Step 2: If not found by entity ID, try matching by userId
        if (!found && uid != null) {
          found = pats.find(p => (p.userId ?? p.UserId) === uid);
        }

        if (found) {
          // Update localStorage cache in case it was missing or stale
          localStorage.setItem('patientEntityId', String(found.id));
          setMyPatient(found); // store the patient's info to display in the form
          // Pre-fill the patientId field so the patient doesn't have to select themselves
          setFormData(prev => ({ ...prev, patientId: String(found.id) }));
        }
      }
    } catch {
      setFetchError('Failed to load doctors and patients. Please refresh.');
    }
  };

  // handleChange: updates the specific changed field in formData
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: validates inputs then calls POST /api/appointments
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Guard: a Patient without a profile cannot book an appointment
    if (isPatient() && !formData.patientId) {
      setError('Your account does not have a patient profile yet. Please ask an administrator to create one for you.');
      return;
    }

    // Parse IDs to integers — parseInt returns NaN for empty strings which we must catch
    const doctorId = parseInt(formData.doctorId, 10);
    const patientId = parseInt(formData.patientId, 10);

    // Validate doctor selection
    if (!formData.doctorId || isNaN(doctorId)) {
      setError('Please select a doctor.');
      return;
    }

    // Validate patient selection
    if (!formData.patientId || isNaN(patientId)) {
      setError('Please select a patient.');
      return;
    }

    setLoading(true);
    try {
      // POST /api/appointments — creates the appointment in the database
      await appointmentsAPI.create({
        DoctorId: doctorId,
        PatientId: patientId,
        // Convert the local datetime string to ISO 8601 format required by the backend
        AppointmentDate: new Date(formData.appointmentDate).toISOString(),
        Notes: formData.notes,
      });

      setSuccess('Appointment scheduled successfully!');
      setTimeout(() => navigate('/appointments'), 1500);
    } catch (err) {
      const errorMessage =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(', ')
          : err?.response?.data?.message || err?.response?.data?.title || err?.message || 'Something went wrong.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title="Schedule New Appointment" backTo="/appointments" backLabel="Appointments" />

        {fetchError && <div className="alert alert-error">{fetchError}</div>}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-section">
            <h3 className="form-section-title">Participants</h3>

            {/* Doctor dropdown — available to all roles */}
            <div className="form-group">
              <label htmlFor="doctorId">Doctor</label>
              <select id="doctorId" name="doctorId" value={formData.doctorId} onChange={handleChange} required>
                <option value="">— Select a doctor —</option>
                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.doctorName} ({doctor.departmentName || 'General'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="patientId">Patient</label>
              {isAdmin() ? (
                // Admin sees a dropdown to pick any patient
                <select id="patientId" name="patientId" value={formData.patientId} onChange={handleChange} required>
                  <option value="">— Select a patient —</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>
                      {patient.patientName} ({patient.email})
                    </option>
                  ))}
                </select>
              ) : myPatient ? (
                // Patient sees a read-only input showing their own name
                <input type="text" value={`${myPatient.patientName} (${myPatient.email})`} disabled />
              ) : (
                // If no patient profile found, show an error — they can't book
                <div className="alert alert-error" style={{ marginBottom: 0 }}>
                  No patient profile found for your account. Please contact an administrator.
                </div>
              )}
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Appointment Details</h3>

            <div className="form-group">
              <label htmlFor="appointmentDate">Date &amp; Time</label>
              <input
                type="datetime-local"
                id="appointmentDate"
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleChange}
                // min prevents booking in the past — build from local-time components, not UTC
                min={(() => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth()+1).padStart(2,'0') + '-' + String(n.getDate()).padStart(2,'0') + 'T' + String(n.getHours()).padStart(2,'0') + ':' + String(n.getMinutes()).padStart(2,'0'); })()}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes <span className="field-optional">(optional)</span></label>
              <textarea id="notes" name="notes" value={formData.notes}
                onChange={handleChange} placeholder="Add any notes about the appointment" />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/appointments')}>
              Cancel
            </button>
            {/* Disable button if loading OR if patient has no profile (can't submit) */}
            <button type="submit" className="btn btn-success" disabled={loading || (isPatient() && !myPatient)}>
              {loading ? 'Scheduling...' : 'Schedule Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateAppointmentPage;
