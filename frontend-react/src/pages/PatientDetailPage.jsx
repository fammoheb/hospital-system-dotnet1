// ─────────────────────────────────────────────────────────────
// PatientDetailPage.jsx — View and edit a specific patient's profile.
// Admin can edit any patient. Patients can only edit their own profile.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsAPI, authAPI } from '../services/api';
import { getUserId, isAdmin, isPatient } from '../utils/auth';
import { extractErrorMessage } from '../utils/helpers';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function PatientDetailPage() {
  const { id } = useParams();  // the patient's entity ID from the URL
  const navigate = useNavigate();

  // formData: the editable medical fields
  const [formData, setFormData] = useState({ dateOfBirth: '', bloodType: '', address: '' });
  const [patient, setPatient] = useState(null); // full patient object from the API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Password change state
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(null);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPwSection, setShowPwSection] = useState(false);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  // fetchPatient: loads the patient data and checks ownership for access control
  const fetchPatient = async () => {
    setLoading(true);
    try {
      const response = await patientsAPI.getById(id);
      setPatient(response.data);
      // Pre-fill form — split the ISO date string to get just "YYYY-MM-DD"
      setFormData({
        dateOfBirth: response.data.dateOfBirth.split('T')[0],
        bloodType: response.data.bloodType,
        address: response.data.address,
      });

      // Security: if a Patient is trying to view someone else's profile, redirect them
      const ownerUserId = response.data.userId ?? response.data.UserId ?? null;
      if (isPatient() && ownerUserId && getUserId() !== ownerUserId) {
        navigate('/unauthorized', { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // handleChange: updates the changed field in formData
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: sends updated patient data to PUT /api/patients/:id
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await patientsAPI.update(id, {
        // Append T00:00:00 to make it a valid ISO datetime string
        DateOfBirth: formData.dateOfBirth ? `${formData.dateOfBirth}T00:00:00` : null,
        BloodType: formData.bloodType,
        Address: formData.address,
      });
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate('/patients'), 1500);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // handleDelete: removes the patient record. Admin or the patient themselves can delete.
  const handleDelete = async () => {
    // Show a different confirmation message depending on who is deleting
    const confirmMsg = isOwner
      ? 'Delete your patient profile? You will still be able to log in.'
      : 'Are you sure you want to delete this patient?';
    if (window.confirm(confirmMsg)) {
      try {
        await patientsAPI.delete(id);
        if (isOwner) {
          // Clear the stale entity ID — the patient profile no longer exists
          localStorage.removeItem('patientEntityId');
          navigate('/');
        } else {
          navigate('/patients');
        }
      } catch (err) {
        setError(extractErrorMessage(err));
      }
    }
  };

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm(prev => ({ ...prev, [name]: value }));
  };

  // handlePwSubmit: validates then calls PUT /api/auth/change-password
  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (pwForm.next !== pwForm.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    if (pwForm.next.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }

    setPwLoading(true);
    try {
      await authAPI.changePassword(pwForm.current, pwForm.next);
      setPwSuccess('Password changed successfully!');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      setPwError(err?.response?.data?.message || err?.message || 'Failed to change password.');
    } finally {
      setPwLoading(false);
    }
  };

  if (loading) return <div className="container"><div className="spinner"></div></div>;

  if (!patient) {
    return (
      <div className="form-page">
        <div className="form-container">
          <PageHeader title="Patient Not Found" backTo="/patients" backLabel="Patients" />
        </div>
      </div>
    );
  }

  // isOwner: true when a Patient is viewing their own record
  const isOwner = isPatient() && (patient.userId ?? patient.UserId) === getUserId();
  // canEdit: Admin or the owning patient can edit
  const canEdit = isAdmin() || isOwner;

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader
          title={isOwner ? 'My Profile' : `Patient: ${patient.patientName}`}
          backTo="/patients"
          backLabel="Patients"
        />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          {/* Read-only account info — cannot be changed here */}
          <div className="form-section">
            <h3 className="form-section-title">Account Info</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={patient.patientName} disabled />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={patient.email} disabled />
              </div>
            </div>
          </div>

          {/* Editable medical information */}
          <div className="form-section">
            <h3 className="form-section-title">Medical Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="dateOfBirth">Date of Birth</label>
                <input type="date" id="dateOfBirth" name="dateOfBirth"
                  value={formData.dateOfBirth} onChange={handleChange} required disabled={!canEdit} />
              </div>
              <div className="form-group">
                <label htmlFor="bloodType">Blood Type</label>
                <select id="bloodType" name="bloodType" value={formData.bloodType}
                  onChange={handleChange} required disabled={!canEdit}>
                  <option value="">Select blood type</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea id="address" name="address" value={formData.address}
                onChange={handleChange} required disabled={!canEdit} />
            </div>
          </div>

          <div className="form-actions">
            {canEdit && (
              <button type="submit" className="btn btn-success">
                {isOwner ? 'Update My Profile' : 'Update Patient'}
              </button>
            )}
            {(isAdmin() || isOwner) && (
              <button type="button" onClick={handleDelete} className="btn btn-danger">
                {isOwner ? 'Delete My Profile' : 'Delete Patient'}
              </button>
            )}
            {!canEdit && (
              <p className="muted">You don't have permission to edit this patient.</p>
            )}
          </div>
        </form>

        {/* Password Change — only visible to the patient who owns this account */}
        {isOwner && (
          <div className="pw-section">
            <button type="button" className="pw-toggle-btn"
              onClick={() => { setShowPwSection(s => !s); setPwError(null); setPwSuccess(null); }}>
              {showPwSection ? '▲ Hide' : '🔒 Change Password'}
            </button>

            {showPwSection && (
              <form onSubmit={handlePwSubmit} className="pw-form styled-form">
                {pwError && <div className="alert alert-error">{pwError}</div>}
                {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}

                <div className="form-section">
                  <h3 className="form-section-title">Change Password</h3>
                  <div className="form-group">
                    <label htmlFor="pw-current">Current Password</label>
                    <input type="password" id="pw-current" name="current"
                      value={pwForm.current} onChange={handlePwChange} placeholder="Enter current password" required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="pw-next">New Password</label>
                      <input type="password" id="pw-next" name="next"
                        value={pwForm.next} onChange={handlePwChange} placeholder="Min. 8 characters" required minLength={8} />
                    </div>
                    <div className="form-group">
                      <label htmlFor="pw-confirm">Confirm New Password</label>
                      <input type="password" id="pw-confirm" name="confirm"
                        value={pwForm.confirm} onChange={handlePwChange} placeholder="Repeat new password" required />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={pwLoading}>
                      {pwLoading ? 'Saving...' : 'Save New Password'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientDetailPage;
