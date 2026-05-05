// ─────────────────────────────────────────────────────────────
// DepartmentDetailPage.jsx — View and edit a single department.
// Admin only — can update name/description or delete the department.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { departmentsAPI } from '../services/api';
import { extractErrorMessage } from '../utils/helpers';
import PageHeader from '../components/PageHeader';
import './FormPages.css';

function DepartmentDetailPage() {
  // useParams: reads the :id from the URL (e.g. /departments/3 → id = "3")
  const { id } = useParams();
  const navigate = useNavigate();

  // formData: holds the editable field values for the form
  const [formData, setFormData] = useState({ name: '', description: '' });

  // department: the full department object returned by the API
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // useEffect: re-fetch when id changes (e.g. navigating between departments)
  useEffect(() => {
    fetchDepartment();
  }, [id]);

  // fetchDepartment: calls GET /api/departments/:id and pre-fills the form
  const fetchDepartment = async () => {
    setLoading(true);
    try {
      const response = await departmentsAPI.getById(id);
      setDepartment(response.data);
      // Pre-fill the form with the current values from the database
      setFormData({ name: response.data.name, description: response.data.description });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // handleChange: updates the changed input field in formData
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // handleSubmit: sends the updated name and description to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await departmentsAPI.update(id, { name: formData.name, description: formData.description });
      setSuccess('Department updated successfully!');
      // Redirect to the department list after 1.5 seconds
      setTimeout(() => navigate('/departments'), 1500);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // handleDelete: confirms then calls DELETE /api/departments/:id
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentsAPI.delete(id);
        navigate('/departments'); // redirect immediately after deletion
      } catch (err) {
        setError(extractErrorMessage(err)); // show error if department has doctors linked to it
      }
    }
  };

  if (loading) return <div className="container"><div className="spinner"></div></div>;

  if (!department) {
    return (
      <div className="form-page">
        <div className="form-container">
          <PageHeader title="Department Not Found" backTo="/departments" backLabel="Departments" />
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-container">
        <PageHeader title={`Department: ${department.name}`} backTo="/departments" backLabel="Departments" />

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="styled-form">
          <div className="form-section">
            <h3 className="form-section-title">Department Information</h3>

            <div className="form-group">
              <label htmlFor="name">Department Name</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea id="description" name="description" value={formData.description} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/departments')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success">
              Update Department
            </button>
            <button type="button" onClick={handleDelete} className="btn btn-danger">
              Delete Department
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DepartmentDetailPage;
