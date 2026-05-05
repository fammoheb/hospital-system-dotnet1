// ─────────────────────────────────────────────────────────────
// DoctorDetailPage.jsx — View and edit a specific doctor's profile.
// Admin can edit any doctor. Doctors can only edit their own profile.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorsAPI, departmentsAPI, authAPI } from '../services/api';
import { getUserId, isAdmin, isDoctor } from '../utils/auth';
import { extractArray, extractErrorMessage } from '../utils/helpers';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function DoctorDetailPage() {
  // useParams: reads :id from the URL (e.g. /doctors/2 → id = "2")
  const { id } = useParams();
  const navigate = useNavigate();

  // formData: the editable professional fields
  const [formData, setFormData] = useState({ departmentId: '', licenseNumber: '', bio: '', yearsOfExperience: '' });
  const [doctor, setDoctor] = useState(null);         // the full doctor object from the API
  const [departments, setDepartments] = useState([]); // list of departments for the dropdown
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Password change state
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(null);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPwSection, setShowPwSection] = useState(false); // toggle visibility of password section

  // useEffect: fetch doctor and departments data when the page loads or id changes
  useEffect(() => {
    fetchData();
  }, [id]);

  // fetchData: loads the doctor and department list in parallel
  const fetchData = async () => {
    setLoading(true);
    try {
      const [doctorRes, deptRes] = await Promise.all([
        doctorsAPI.getById(id),
        departmentsAPI.getAll(),
      ]);
      setDoctor(doctorRes.data);
      setDepartments(extractArray(deptRes.data));
      // Pre-fill the form with the doctor's current values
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

  // handleChange: updates the changed form field in formData
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: sends updated doctor data to PUT /api/doctors/:id
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await doctorsAPI.update(id, {
        DepartmentId: parseInt(formData.departmentId, 10), // convert string to integer for the backend
        LicenseNumber: formData.licenseNumber,
        Bio: formData.bio,
        YearsOfExperience: parseInt(formData.yearsOfExperience, 10),
      });
      setSuccess('Doctor profile updated successfully!');
      setTimeout(() => navigate('/doctors'), 1500);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // handleDelete: Admin only — permanently removes the doctor record
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await doctorsAPI.delete(id);
        navigate('/doctors');
      } catch (err) {
        setError(extractErrorMessage(err));
      }
    }
  };

  // handlePwChange: updates the password form field that changed
  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm(prev => ({ ...prev, [name]: value }));
  };

  // handlePwSubmit: validates passwords then calls PUT /api/auth/change-password
  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    // Client-side validation before hitting the server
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
      setPwForm({ current: '', next: '', confirm: '' }); // clear fields on success
    } catch (err) {
      setPwError(err?.response?.data?.message || err?.message || 'Failed to change password.');
    } finally {
      setPwLoading(false);
    }
  };

  if (loading) return <div className="container"><div className="spinner"></div></div>;

  if (!doctor) {
    return (
      <div className="form-page">
        <div className="form-container">
          <PageHeader title="Doctor Not Found" backTo="/doctors" backLabel="Doctors" />
        </div>
      </div>
    );
  }

  // ownerUserId: the User ID that owns this doctor record
  const ownerUserId = doctor.userId ?? doctor.UserId;
  // isOwner: true if the logged-in doctor is viewing their own profile
  const isOwner = isDoctor() && ownerUserId === getUserId();
  // canEdit: Admin can edit anyone; a Doctor can edit only their own profile
  const canEdit = isAdmin() || isOwner;

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader
          title={isOwner ? 'My Doctor Profile' : `Doctor: ${doctor.doctorName}`}
          backTo="/doctors"
          backLabel="Doctors"
        />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          {/* Read-only section — name cannot be changed here */}
          <div className="form-section">
            <h3 className="form-section-title">Account Info</h3>
            <div className="form-group">
              <label>Doctor Name</label>
              <input type="text" value={doctor.doctorName} disabled />
            </div>
          </div>

          {/* Editable professional details */}
          <div className="form-section">
            <h3 className="form-section-title">Professional Details</h3>

            <div className="form-group">
              <label htmlFor="departmentId">Department</label>
              <select id="departmentId" name="departmentId" value={formData.departmentId}
                onChange={handleChange} required disabled={!canEdit}>
                <option value="">Select a department</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="licenseNumber">License Number</label>
                <input type="text" id="licenseNumber" name="licenseNumber"
                  value={formData.licenseNumber} onChange={handleChange} required disabled={!canEdit} />
              </div>
              <div className="form-group">
                <label htmlFor="yearsOfExperience">Years of Experience</label>
                <input type="number" id="yearsOfExperience" name="yearsOfExperience"
                  value={formData.yearsOfExperience} onChange={handleChange} min="0" max="60" required disabled={!canEdit} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} required disabled={!canEdit} />
            </div>
          </div>

          <div className="form-actions">
            {canEdit ? (
              <>
                <button type="submit" className="btn btn-success">
                  {isOwner ? 'Update My Profile' : 'Update Doctor'}
                </button>
                {/* Only Admin can delete a doctor */}
                {isAdmin() && (
                  <button type="button" onClick={handleDelete} className="btn btn-danger">
                    Delete Doctor
                  </button>
                )}
              </>
            ) : (
              <p className="muted">You can view this profile but cannot edit it.</p>
            )}
          </div>
        </form>

        {/* Change Password section — only visible to the doctor who owns this account */}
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

export default DoctorDetailPage;
