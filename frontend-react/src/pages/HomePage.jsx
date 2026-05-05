import { Link } from 'react-router-dom';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Welcome to Hospital Management System</h1>
        <p>Manage doctors, patients, appointments, and departments efficiently</p>
      </div>

      <div className="container">
        <div className="features-section">
          <div className="feature-card">
            <h2>👨‍⚕️ Doctors</h2>
            <p>Manage doctor information, specializations, and departments</p>
            <Link to="/doctors" className="btn btn-primary">
              View Doctors
            </Link>
          </div>

          <div className="feature-card">
            <h2>🏥 Patients</h2>
            <p>View and manage patient records and medical information</p>
            <Link to="/patients" className="btn btn-primary">
              View Patients
            </Link>
          </div>

          <div className="feature-card">
            <h2>📅 Appointments</h2>
            <p>Schedule and manage appointments between doctors and patients</p>
            <Link to="/appointments" className="btn btn-primary">
              View Appointments
            </Link>
          </div>

          <div className="feature-card">
            <h2>🏢 Departments</h2>
            <p>Manage hospital departments and their descriptions</p>
            <Link to="/departments" className="btn btn-primary">
              View Departments
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
