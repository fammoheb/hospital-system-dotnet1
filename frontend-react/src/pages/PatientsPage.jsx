// ─────────────────────────────────────────────────────────────
// PatientsPage.jsx — Shows a table of patients.
// Admin/Doctor see all patients. Patients only see their own record.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { patientsAPI } from '../services/api';
import { isAdmin, isPatient, getUserId } from '../utils/auth';
import { extractArray } from '../utils/helpers';
import './ListPages.css';

function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect: fetch patients once when the component mounts
  useEffect(() => {
    fetchPatients();
  }, []);

  // fetchPatients: fetches all patients from the backend, then filters by role if needed
  const fetchPatients = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientsAPI.getAll();
      let list = extractArray(response.data);

      // If the logged-in user is a Patient, only show their own record
      // A Patient should not see other patients' data
      if (isPatient()) {
        const uid = getUserId(); // the logged-in user's User table ID
        if (uid != null) {
          // Keep only the patient record whose userId matches the logged-in userId
          list = list.filter(p => (p.userId ?? p.UserId) === uid || (p.userId ?? p.UserId) === String(uid));
        }
      }

      setPatients(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  // handleDelete: confirms then calls DELETE /api/patients/:id
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await patientsAPI.delete(id);
        // Remove deleted patient from local state immediately (no re-fetch needed)
        setPatients(patients.filter(patient => patient.id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete patient');
      }
    }
  };

  return (
    <div className="list-page">
      <div className="container">
        <div className="list-header">
          <h1>Patients</h1>
          {/* Only Admin can add new patients */}
          {isAdmin() && (
            <Link to="/patients/new" className="btn btn-success">
              + Add New Patient
            </Link>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <div className="spinner"></div>}

        {!loading && patients.length === 0 && (
          <div className="alert alert-info">No patients found. <Link to="/patients/new">Create one</Link></div>
        )}

        {!loading && patients.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Blood Type</th>
                <th>Date of Birth</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(patient => (
                <tr key={patient.id}>
                  <td>{patient.patientName}</td>
                  <td>{patient.email}</td>
                  <td>{patient.bloodType}</td>
                  {/* Format the ISO date string into a readable local date */}
                  <td>{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
                  <td>{patient.address}</td>
                  <td className="actions">
                    <Link to={`/patients/${patient.id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(patient.id)}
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

export default PatientsPage;
