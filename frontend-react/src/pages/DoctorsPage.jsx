// ─────────────────────────────────────────────────────────────
// DoctorsPage.jsx — Shows a table of all doctors.
// All roles can view. Only Admin can add or delete.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doctorsAPI } from '../services/api';
import { isAdmin } from '../utils/auth';
import { extractArray } from '../utils/helpers';
import './ListPages.css';

function DoctorsPage() {
  // doctors: the list of doctor objects fetched from the backend
  const [doctors, setDoctors] = useState([]);

  // loading: true while waiting for the API response (shows a spinner)
  const [loading, setLoading] = useState(true);

  // error: stores any fetch or delete error message
  const [error, setError] = useState(null);

  // useEffect: runs fetchDoctors once when the component first renders (empty [] dependency)
  useEffect(() => {
    fetchDoctors();
  }, []);

  // fetchDoctors: calls GET /api/doctors and stores the result in state
  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await doctorsAPI.getAll();
      // extractArray handles both plain array and .NET $values format
      setDoctors(extractArray(response.data));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch doctors');
    } finally {
      setLoading(false); // always stop the spinner whether success or failure
    }
  };

  // handleDelete: asks for confirmation, then calls DELETE /api/doctors/:id
  const handleDelete = async (id) => {
    // window.confirm shows a browser dialog — returns true if user clicks OK
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await doctorsAPI.delete(id);
        // Remove the deleted doctor from local state without re-fetching the whole list
        setDoctors(doctors.filter(doctor => doctor.id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete doctor');
      }
    }
  };

  return (
    <div className="list-page">
      <div className="container">
        <div className="list-header">
          <h1>Doctors</h1>
          {/* Only show the Add button if the logged-in user is an Admin */}
          {isAdmin() && (
            <Link to="/doctors/new" className="btn btn-success">
              + Add New Doctor
            </Link>
          )}
        </div>

        {/* Show error banner if something went wrong */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Show spinner while loading */}
        {loading && <div className="spinner"></div>}

        {/* Show message if no doctors exist yet */}
        {!loading && doctors.length === 0 && (
          <div className="alert alert-info">No doctors found. <Link to="/doctors/new">Create one</Link></div>
        )}

        {/* Show the table once data is loaded and there are doctors */}
        {!loading && doctors.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>License</th>
                <th>Experience</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Render one row per doctor — key={doctor.id} helps React track list items */}
              {doctors.map(doctor => (
                <tr key={doctor.id}>
                  <td>{doctor.doctorName}</td>
                  <td>{doctor.departmentName}</td>
                  <td>{doctor.licenseNumber}</td>
                  <td>{doctor.yearsOfExperience} years</td>
                  <td className="actions">
                    {/* View button links to the detail page for this specific doctor */}
                    <Link to={`/doctors/${doctor.id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                    {/* Delete button only visible to Admin */}
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(doctor.id)}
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

export default DoctorsPage;
