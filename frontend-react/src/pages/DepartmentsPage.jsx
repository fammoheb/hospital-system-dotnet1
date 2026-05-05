// ─────────────────────────────────────────────────────────────
// DepartmentsPage.jsx — Shows a table of all hospital departments.
// All roles can view. Only Admin can add or delete.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { departmentsAPI } from '../services/api';
import { isAdmin } from '../utils/auth';
import { extractArray } from '../utils/helpers';
import './ListPages.css';

function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect: fetch departments when the component first renders
  useEffect(() => {
    fetchDepartments();
  }, []);

  // fetchDepartments: calls GET /api/departments and stores the result
  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await departmentsAPI.getAll();
      setDepartments(extractArray(response.data));
    } catch (err) {
      // Try to extract the most meaningful error message available
      const errorMessage =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(', ')
          : err?.response?.data?.message ||
            err?.response?.data?.title ||
            err?.response?.data ||
            err?.message ||
            'Something went wrong';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // handleDelete: asks for confirmation then calls DELETE /api/departments/:id
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentsAPI.delete(id);
        // Filter out the deleted department from the local list
        setDepartments(departments.filter(dept => dept.id !== id));
      } catch (err) {
        const errorMessage =
          err?.response?.data?.errors
            ? Object.values(err.response.data.errors).flat().join(', ')
            : err?.response?.data?.message ||
              err?.response?.data?.title ||
              err?.response?.data ||
              err?.message ||
              'Something went wrong';
        setError(errorMessage);
      }
    }
  };

  return (
    <div className="list-page">
      <div className="container">
        <div className="list-header">
          <h1>Departments</h1>
          {/* Only Admin can create new departments */}
          {isAdmin() && (
            <Link to="/departments/new" className="btn btn-success">
              + Add New Department
            </Link>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <div className="spinner"></div>}

        {!loading && departments.length === 0 && (
          <div className="alert alert-info">No departments found. <Link to="/departments/new">Create one</Link></div>
        )}

        {!loading && departments.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map(department => (
                <tr key={department.id}>
                  <td>{department.name}</td>
                  <td>{department.description}</td>
                  <td className="actions">
                    <Link to={`/departments/${department.id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(department.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DepartmentsPage;
