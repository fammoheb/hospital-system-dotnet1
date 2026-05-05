import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsAPI, authAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function CreatePatientPage() {
  const [mode, setMode] = useState('new'); // 'new' | 'existing'
  const navigate = useNavigate();

  // --- New account form state ---
  const [newForm, setNewForm] = useState({
    fullName: '', email: '', password: '',
    dateOfBirth: '', bloodType: '', address: '',
  });

  // --- Link existing user state ---
  const [linkForm, setLinkForm] = useState({
    userId: '', dateOfBirth: '', bloodType: '', address: '',
  });
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (mode === 'existing') loadAvailableUsers();
  }, [mode]);

  const loadAvailableUsers = async () => {
    setLoadingUsers(true);
    try {
      const [usersRes, patientsRes] = await Promise.all([
        authAPI.getUsers(),
        patientsAPI.getAll(),
      ]);
      const allUsers = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.$values || [];
      const allPatients = Array.isArray(patientsRes.data) ? patientsRes.data : patientsRes.data?.$values || [];
      const takenUserIds = new Set(allPatients.map(p => p.userId ?? p.UserId));
      setAvailableUsers(allUsers.filter(u => u.role === 'Patient' && !takenUserIds.has(u.id)));
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleNewChange = (e) => {
    const { name, value } = e.target;
    setNewForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLinkChange = (e) => {
    const { name, value } = e.target;
    setLinkForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'new') {
        await patientsAPI.createFull({
          FullName: newForm.fullName,
          Email: newForm.email,
          Password: newForm.password,
          DateOfBirth: `${newForm.dateOfBirth}T00:00:00`,
          BloodType: newForm.bloodType,
          Address: newForm.address,
        });
      } else {
        await patientsAPI.create({
          UserId: parseInt(linkForm.userId, 10),
          DateOfBirth: `${linkForm.dateOfBirth}T00:00:00`,
          BloodType: linkForm.bloodType,
          Address: linkForm.address,
        });
      }
      setSuccess('Patient created successfully!');
      setTimeout(() => navigate('/patients'), 1500);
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

  const selectedUser = availableUsers.find(u => String(u.id) === String(linkForm.userId));

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title="Add New Patient" backTo="/patients" backLabel="Patients" />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Mode toggle */}
        <div className="mode-toggle">
          <button
            type="button"
            className={`mode-btn ${mode === 'new' ? 'active' : ''}`}
            onClick={() => { setMode('new'); setError(null); }}
          >
            Create New Account
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'existing' ? 'active' : ''}`}
            onClick={() => { setMode('existing'); setError(null); }}
          >
            Link Existing User
          </button>
        </div>

        <form onSubmit={handleSubmit} className="styled-form">
          {mode === 'new' ? (
            <>
              <div className="form-section">
                <h3 className="form-section-title">Account Credentials</h3>
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input type="text" id="fullName" name="fullName" value={newForm.fullName}
                    onChange={handleNewChange} placeholder="e.g. John Smith" required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input type="email" id="email" name="email" value={newForm.email}
                      onChange={handleNewChange} placeholder="patient@email.com" required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input type="password" id="password" name="password" value={newForm.password}
                      onChange={handleNewChange} placeholder="Min. 8 characters" required minLength={8} />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">Medical Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="dateOfBirth">Date of Birth</label>
                    <input type="date" id="dateOfBirth" name="dateOfBirth" value={newForm.dateOfBirth}
                      onChange={handleNewChange} max={new Date().toISOString().split('T')[0]} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="bloodType">Blood Type</label>
                    <select id="bloodType" name="bloodType" value={newForm.bloodType}
                      onChange={handleNewChange} required>
                      <option value="">— Select —</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <textarea id="address" name="address" value={newForm.address}
                    onChange={handleNewChange} placeholder="Enter full address" required />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="form-section">
                <h3 className="form-section-title">Select Existing Patient User</h3>
                <div className="form-group">
                  <label htmlFor="userId">Registered Patient User</label>
                  {loadingUsers ? (
                    <div className="input-loading">Loading users...</div>
                  ) : availableUsers.length === 0 ? (
                    <div className="alert alert-info" style={{ marginBottom: 0 }}>
                      No unlinked Patient-role accounts found. Use "Create New Account" instead.
                    </div>
                  ) : (
                    <select id="userId" name="userId" value={linkForm.userId}
                      onChange={handleLinkChange} required>
                      <option value="">— Select a user —</option>
                      {availableUsers.map(u => (
                        <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>
                      ))}
                    </select>
                  )}
                  {selectedUser && (
                    <div className="field-hint">User ID: <strong>{selectedUser.id}</strong></div>
                  )}
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">Medical Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="linkDob">Date of Birth</label>
                    <input type="date" id="linkDob" name="dateOfBirth" value={linkForm.dateOfBirth}
                      onChange={handleLinkChange} max={new Date().toISOString().split('T')[0]} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="linkBloodType">Blood Type</label>
                    <select id="linkBloodType" name="bloodType" value={linkForm.bloodType}
                      onChange={handleLinkChange} required>
                      <option value="">— Select —</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="linkAddress">Address</label>
                  <textarea id="linkAddress" name="address" value={linkForm.address}
                    onChange={handleLinkChange} placeholder="Enter full address" required />
                </div>
              </div>
            </>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/patients')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success"
              disabled={submitting || (mode === 'existing' && (loadingUsers || availableUsers.length === 0))}>
              {submitting ? 'Creating...' : 'Create Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePatientPage;
