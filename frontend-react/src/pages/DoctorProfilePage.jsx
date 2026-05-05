import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorsAPI, departmentsAPI, authAPI } from '../services/api';
import { getUserName, getDoctorEntityId } from '../utils/auth';
import { extractArray, extractErrorMessage } from '../utils/helpers';
import './DoctorProfilePage.css';

function DoctorProfilePage() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Profile edit state
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ departmentId: '', licenseNumber: '', bio: '', yearsOfExperience: '' });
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
      const entityId = getDoctorEntityId();
      if (!entityId) {
        setError('No doctor profile found for your account. Please contact the administrator.');
        setLoading(false);
        return;
      }

      const [doctorRes, deptRes] = await Promise.all([
        doctorsAPI.getById(entityId),
        departmentsAPI.getAll(),
      ]);

      setDoctor(doctorRes.data);
      setDepartments(extractArray(deptRes.data));
      setFormData({
        departmentId: doctorRes.data.departmentId ?? '',
        licenseNumber: doctorRes.data.licenseNumber ?? '',
        bio: doctorRes.data.bio ?? '',
        yearsOfExperience: doctorRes.data.yearsOfExperience ?? '',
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
      const entityId = getDoctorEntityId();
      await doctorsAPI.update(entityId, {
        DepartmentId: parseInt(formData.departmentId, 10),
        LicenseNumber: formData.licenseNumber,
        Bio: formData.bio,
        YearsOfExperience: parseInt(formData.yearsOfExperience, 10),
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
    // reset form to current doctor values
    if (doctor) {
      setFormData({
        departmentId: doctor.departmentId ?? '',
        licenseNumber: doctor.licenseNumber ?? '',
        bio: doctor.bio ?? '',
        yearsOfExperience: doctor.yearsOfExperience ?? '',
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

  const name = getUserName() || doctor?.doctorName || 'Doctor';
  const initial = name.trim()[0]?.toUpperCase() || 'D';

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-error-card">
          <div className="profile-error-icon">⚠️</div>
          <h2>Profile Unavailable</h2>
          <p>{error}</p>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    );
  }

  const currentDept = departments.find(d => String(d.id) === String(formData.departmentId));

  return (
    <div className="profile-page">
      {/* ── Hero card ── */}
      <div className="profile-hero">
        <div className="profile-avatar">{initial}</div>
        <div className="profile-hero-info">
          <h1 className="profile-name">{doctor.doctorName}</h1>
          <div className="profile-meta">
            <span className="profile-badge dept-badge">
              🏥 {doctor.departmentName || 'Department'}
            </span>
            <span className="profile-badge exp-badge">
              📅 {doctor.yearsOfExperience} {doctor.yearsOfExperience === 1 ? 'year' : 'years'} experience
            </span>
            <span className="profile-badge license-badge">
              🪪 {doctor.licenseNumber}
            </span>
          </div>
          {doctor.bio && <p className="profile-bio">{doctor.bio}</p>}
        </div>
        <button
          className="btn-edit-profile"
          onClick={() => { setEditMode(prev => !prev); setSaveError(null); setSaveSuccess(null); }}
        >
          {editMode ? '✕ Cancel Edit' : '✏️ Edit Profile'}
        </button>
      </div>

      {saveSuccess && <div className="alert alert-success profile-alert">{saveSuccess}</div>}

      {/* ── Edit form ── */}
      {editMode && (
        <div className="profile-section">
          <h2 className="profile-section-title">Edit Profile</h2>

          {saveError && <div className="alert alert-error">{saveError}</div>}

          <form onSubmit={handleSave} className="profile-form">
            <div className="profile-form-grid">
              <div className="form-group">
                <label htmlFor="departmentId">Department</label>
                <select id="departmentId" name="departmentId" value={formData.departmentId}
                  onChange={handleFormChange} required>
                  <option value="">— Select department —</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="licenseNumber">License Number</label>
                <input type="text" id="licenseNumber" name="licenseNumber"
                  value={formData.licenseNumber} onChange={handleFormChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="yearsOfExperience">Years of Experience</label>
                <input type="number" id="yearsOfExperience" name="yearsOfExperience"
                  value={formData.yearsOfExperience} onChange={handleFormChange}
                  min="0" max="60" required />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea id="bio" name="bio" rows={4}
                value={formData.bio} onChange={handleFormChange}
                placeholder="Tell patients about yourself..." />
            </div>

            <div className="profile-form-actions">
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
        <div className="profile-details-grid">
          <div className="profile-detail-card">
            <div className="detail-icon">🏥</div>
            <div>
              <p className="detail-label">Department</p>
              <p className="detail-value">{doctor.departmentName || '—'}</p>
            </div>
          </div>
          <div className="profile-detail-card">
            <div className="detail-icon">🪪</div>
            <div>
              <p className="detail-label">License Number</p>
              <p className="detail-value">{doctor.licenseNumber || '—'}</p>
            </div>
          </div>
          <div className="profile-detail-card">
            <div className="detail-icon">📅</div>
            <div>
              <p className="detail-label">Experience</p>
              <p className="detail-value">{doctor.yearsOfExperience} years</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Change Password ── */}
      <div className="profile-section">
        <button
          type="button"
          className="pw-toggle-btn"
          onClick={() => { setShowPw(s => !s); setPwError(null); setPwSuccess(null); }}
        >
          {showPw ? '▲ Hide' : '🔒 Change Password'}
        </button>

        {showPw && (
          <form onSubmit={handlePwSubmit} className="profile-form" style={{ marginTop: '20px' }}>
            <h2 className="profile-section-title" style={{ marginBottom: '16px' }}>Change Password</h2>

            {pwError && <div className="alert alert-error">{pwError}</div>}
            {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}

            <div className="form-group">
              <label htmlFor="pw-current">Current Password</label>
              <input type="password" id="pw-current" name="current"
                value={pwForm.current} onChange={handlePwChange}
                placeholder="Enter current password" required />
            </div>

            <div className="profile-form-grid">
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

            <div className="profile-form-actions">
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

export default DoctorProfilePage;
