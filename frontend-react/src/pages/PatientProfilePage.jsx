import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsAPI, authAPI } from '../services/api';
import { getUserName, getPatientEntityId } from '../utils/auth';
import { extractErrorMessage } from '../utils/helpers';
import './PatientProfilePage.css';

function PatientProfilePage() {
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Profile edit state
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ dateOfBirth: '', bloodType: '', address: '' });
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(null);

  // Password change state
  const [showPw, setShowPw] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const entityId = getPatientEntityId();
      if (!entityId) {
        setError('No patient profile found for your account. Please contact the administrator.');
        setLoading(false);
        return;
      }

      const res = await patientsAPI.getById(entityId);
      setPatient(res.data);
      setFormData({
        dateOfBirth: res.data.dateOfBirth?.split('T')[0] ?? '',
        bloodType: res.data.bloodType ?? '',
        address: res.data.address ?? '',
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setSaveError(null);
    setSaveSuccess(null);
    try {
      const entityId = getPatientEntityId();
      await patientsAPI.update(entityId, {
        DateOfBirth: formData.dateOfBirth ? `${formData.dateOfBirth}T00:00:00` : null,
        BloodType: formData.bloodType,
        Address: formData.address,
      });
      setSaveSuccess('Profile updated successfully!');
      setEditMode(false);
      loadProfile();
    } catch (err) {
      setSaveError(extractErrorMessage(err));
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setSaveError(null);
    if (patient) {
      setFormData({
        dateOfBirth: patient.dateOfBirth?.split('T')[0] ?? '',
        bloodType: patient.bloodType ?? '',
        address: patient.address ?? '',
      });
    }
  };

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);
    if (pwForm.next !== pwForm.confirm) { setPwError('New passwords do not match.'); return; }
    if (pwForm.next.length < 8) { setPwError('New password must be at least 8 characters.'); return; }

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

  const formatDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const name = getUserName() || patient?.patientName || 'Patient';
  const initial = name.trim()[0]?.toUpperCase() || 'P';

  if (loading) {
    return (
      <div className="patient-profile-page">
        <div className="pp-loading">
          <div className="spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-profile-page">
        <div className="pp-error-card">
          <div className="pp-error-icon">⚠️</div>
          <h2>Profile Unavailable</h2>
          <p>{error}</p>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-profile-page">
      {/* ── Hero card ── */}
      <div className="pp-hero">
        <div className="pp-avatar">{initial}</div>
        <div className="pp-hero-info">
          <h1 className="pp-name">{patient.patientName}</h1>
          <div className="pp-meta">
            <span className="pp-badge email-badge">✉️ {patient.email}</span>
            <span className="pp-badge blood-badge">🩸 {patient.bloodType || 'Blood type not set'}</span>
            <span className="pp-badge dob-badge">🎂 {formatDate(patient.dateOfBirth)}</span>
          </div>
          {patient.address && <p className="pp-address">📍 {patient.address}</p>}
        </div>
        <button
          className="pp-btn-edit"
          onClick={() => { setEditMode(prev => !prev); setSaveError(null); setSaveSuccess(null); }}
        >
          {editMode ? '✕ Cancel Edit' : '✏️ Edit Profile'}
        </button>
      </div>

      {saveSuccess && <div className="alert alert-success pp-alert">{saveSuccess}</div>}

      {/* ── Edit form ── */}
      {editMode && (
        <div className="pp-section">
          <h2 className="pp-section-title">Edit Profile</h2>
          {saveError && <div className="alert alert-error">{saveError}</div>}

          <form onSubmit={handleSave} className="pp-form">
            <div className="pp-form-grid">
              <div className="form-group">
                <label htmlFor="dateOfBirth">Date of Birth</label>
                <input type="date" id="dateOfBirth" name="dateOfBirth"
                  value={formData.dateOfBirth} onChange={handleFormChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="bloodType">Blood Type</label>
                <select id="bloodType" name="bloodType" value={formData.bloodType}
                  onChange={handleFormChange} required>
                  <option value="">— Select blood type —</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea id="address" name="address" rows={3}
                value={formData.address} onChange={handleFormChange}
                placeholder="Your home address..." required />
            </div>

            <div className="pp-form-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" disabled={saveLoading}>
                {saveLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Details view (when not editing) ── */}
      {!editMode && (
        <div className="pp-details-grid">
          <div className="pp-detail-card">
            <div className="pp-detail-icon">🎂</div>
            <div>
              <p className="pp-detail-label">Date of Birth</p>
              <p className="pp-detail-value">{formatDate(patient.dateOfBirth)}</p>
            </div>
          </div>
          <div className="pp-detail-card">
            <div className="pp-detail-icon">🩸</div>
            <div>
              <p className="pp-detail-label">Blood Type</p>
              <p className="pp-detail-value">{patient.bloodType || '—'}</p>
            </div>
          </div>
          <div className="pp-detail-card">
            <div className="pp-detail-icon">📍</div>
            <div>
              <p className="pp-detail-label">Address</p>
              <p className="pp-detail-value pp-address-value">{patient.address || '—'}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Change Password ── */}
      <div className="pp-section">
        <button
          type="button"
          className="pp-pw-toggle-btn"
          onClick={() => { setShowPw(s => !s); setPwError(null); setPwSuccess(null); }}
        >
          {showPw ? '▲ Hide' : '🔒 Change Password'}
        </button>

        {showPw && (
          <form onSubmit={handlePwSubmit} className="pp-form" style={{ marginTop: '20px' }}>
            <h2 className="pp-section-title" style={{ marginBottom: '16px' }}>Change Password</h2>

            {pwError && <div className="alert alert-error">{pwError}</div>}
            {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}

            <div className="form-group">
              <label htmlFor="pw-current">Current Password</label>
              <input type="password" id="pw-current" name="current"
                value={pwForm.current} onChange={handlePwChange}
                placeholder="Enter current password" required />
            </div>

            <div className="pp-form-grid">
              <div className="form-group">
                <label htmlFor="pw-next">New Password</label>
                <input type="password" id="pw-next" name="next"
                  value={pwForm.next} onChange={handlePwChange}
                  placeholder="Min. 8 characters" required minLength={8} />
              </div>
              <div className="form-group">
                <label htmlFor="pw-confirm">Confirm New Password</label>
                <input type="password" id="pw-confirm" name="confirm"
                  value={pwForm.confirm} onChange={handlePwChange}
                  placeholder="Repeat new password" required />
              </div>
            </div>

            <div className="pp-form-actions">
              <button type="submit" className="btn btn-primary" disabled={pwLoading}>
                {pwLoading ? 'Saving...' : 'Save New Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default PatientProfilePage;
