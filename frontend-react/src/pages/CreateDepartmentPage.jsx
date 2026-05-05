// ─────────────────────────────────────────────────────────────
// CreateDepartmentPage.jsx — Form to create a new hospital department.
// Admin only.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { departmentsAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function CreateDepartmentPage() {
  // formData: holds the name and description input values
  const [formData, setFormData] = useState({ name: '', description: '' });

  const [loading, setLoading] = useState(false); // true while the API call is in progress
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  // handleChange: updates the changed field in formData as the user types
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: sends the new department data to POST /api/departments
  const handleSubmit = async (e) => {
    e.preventDefault(); // prevent page reload on form submit
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // POST /api/departments — creates the new department in the database
      await departmentsAPI.create({ Name: formData.name, Description: formData.description });
      setSuccess('Department created successfully!');
      // Redirect to the departments list after 1.5 seconds
      setTimeout(() => navigate('/departments'), 1500);
    } catch (err) {
      // Extract the most meaningful error message from the response
      const msg =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(', ')
          : err?.response?.data?.message || err?.response?.data?.title || err?.message || 'Something went wrong';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title="Add New Department" backTo="/departments" backLabel="Departments" />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-section">
            <h3 className="form-section-title">Department Information</h3>

            <div className="form-group">
              <label htmlFor="name">Department Name</label>
              <input type="text" id="name" name="name" value={formData.name}
                onChange={handleChange} required placeholder="e.g., Cardiology" />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea id="description" name="description" value={formData.description}
                onChange={handleChange} required placeholder="Describe the department's scope and services" />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/departments')}>
              Cancel
            </button>
            {/* Button is disabled while submitting to prevent double-clicks */}
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Creating...' : 'Create Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateDepartmentPage;
