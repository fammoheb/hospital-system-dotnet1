import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorsAPI, departmentsAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function CreateDoctorPage() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loadingDeps, setLoadingDeps] = useState(true);

  const [form, setForm] = useState({
    fullName: '', email: '', password: '',
    departmentId: '', licenseNumber: '', bio: '', yearsOfExperience: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const res = await departmentsAPI.getAll();
      const deps = Array.isArray(res.data) ? res.data : res.data?.$values || [];
      setDepartments(deps);
    } catch {
      setError('Failed to load departments.');
    } finally {
      setLoadingDeps(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await doctorsAPI.createFull({
        FullName: form.fullName,
        Email: form.email,
        Password: form.password,
        DepartmentId: parseInt(form.departmentId, 10),
        LicenseNumber: form.licenseNumber,
        Bio: form.bio,
        YearsOfExperience: parseInt(form.yearsOfExperience, 10) || 0,
      });
      setSuccess('Doctor created successfully!');
      setTimeout(() => navigate('/doctors'), 1500);
    } catch (err) {
      const msg =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(', ')
          : err?.response?.data?.message || err?.response?.data?.title || err?.message || 'Something went wrong';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title="Add New Doctor" backTo="/doctors" backLabel="Doctors" />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-section">
            <h3 className="form-section-title">Account Credentials</h3>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input type="text" id="fullName" name="fullName" value={form.fullName}
                onChange={handleChange} placeholder="Dr. Jane Smith" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input type="email" id="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="doctor@hospital.com" required />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" value={form.password}
                  onChange={handleChange} placeholder="Min. 8 characters" required minLength={8} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Professional Details</h3>
            <div className="form-group">
              <label htmlFor="departmentId">Department</label>
              <select id="departmentId" name="departmentId" value={form.departmentId}
                onChange={handleChange} required disabled={loadingDeps}>
                <option value="">— Select a department —</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="licenseNumber">License Number</label>
                <input type="text" id="licenseNumber" name="licenseNumber" value={form.licenseNumber}
                  onChange={handleChange} placeholder="e.g. LIC-0012" required />
              </div>
              <div className="form-group">
                <label htmlFor="yearsOfExperience">Years of Experience</label>
                <input type="number" id="yearsOfExperience" name="yearsOfExperience"
                  value={form.yearsOfExperience} onChange={handleChange} min="0" max="60" placeholder="0" />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea id="bio" name="bio" value={form.bio}
                onChange={handleChange} placeholder="Brief professional background..." required />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/doctors')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateDoctorPage;
