import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DoctorsPage from './pages/DoctorsPage';
import CreateDoctorPage from './pages/CreateDoctorPage';
import DoctorDetailPage from './pages/DoctorDetailPage';
import PatientsPage from './pages/PatientsPage';
import CreatePatientPage from './pages/CreatePatientPage';
import PatientDetailPage from './pages/PatientDetailPage';
import AppointmentsPage from './pages/AppointmentsPage';
import CreateAppointmentPage from './pages/CreateAppointmentPage';
import AppointmentDetailPage from './pages/AppointmentDetailPage';
import DepartmentsPage from './pages/DepartmentsPage';
import CreateDepartmentPage from './pages/CreateDepartmentPage';
import DepartmentDetailPage from './pages/DepartmentDetailPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import PatientProfilePage from './pages/PatientProfilePage';
import ProtectedRoute from './components/ProtectedRoute';
import UnauthorizedPage from './pages/UnauthorizedPage';
import Footer from './components/Footer';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <DashboardPage />
          </ProtectedRoute>
        } />

        {/* Doctors Routes */}
        <Route path="/doctors" element={
          <ProtectedRoute allowedRoles={["Admin","Doctor","Patient"]}>
            <DoctorsPage />
          </ProtectedRoute>
        } />
        <Route path="/doctors/new" element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <CreateDoctorPage />
          </ProtectedRoute>
        } />
        <Route path="/doctors/:id" element={
          <ProtectedRoute allowedRoles={["Admin","Patient","Doctor"]}>
            <DoctorDetailPage />
          </ProtectedRoute>
        } />

        {/* Patients Routes */}
        <Route path="/patients" element={
          <ProtectedRoute allowedRoles={["Admin","Doctor","Patient"]}>
            <PatientsPage />
          </ProtectedRoute>
        } />
        <Route path="/patients/new" element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <CreatePatientPage />
          </ProtectedRoute>
        } />
        <Route path="/patients/:id" element={
          <ProtectedRoute allowedRoles={["Admin","Patient"]}>
            <PatientDetailPage />
          </ProtectedRoute>
        } />

        {/* Appointments Routes */}
        <Route path="/appointments" element={
          <ProtectedRoute allowedRoles={["Admin","Doctor","Patient"]}>
            <AppointmentsPage />
          </ProtectedRoute>
        } />
        <Route path="/appointments/new" element={
          <ProtectedRoute allowedRoles={["Admin","Patient"]}>
            <CreateAppointmentPage />
          </ProtectedRoute>
        } />
        <Route path="/appointments/:id" element={
          <ProtectedRoute allowedRoles={["Admin","Doctor","Patient"]}>
            <AppointmentDetailPage />
          </ProtectedRoute>
        } />

        {/* Departments Routes */}
        <Route path="/departments" element={
          <ProtectedRoute allowedRoles={["Admin","Doctor","Patient"]}>
            <DepartmentsPage />
          </ProtectedRoute>
        } />
        <Route path="/departments/new" element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <CreateDepartmentPage />
          </ProtectedRoute>
        } />
        <Route path="/departments/:id" element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <DepartmentDetailPage />
          </ProtectedRoute>
        } />

        {/* Doctor Profile */}
        <Route path="/my-profile" element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorProfilePage />
          </ProtectedRoute>
        } />

        {/* Patient Profile */}
        <Route path="/my-patient-profile" element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientProfilePage />
          </ProtectedRoute>
        } />

        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />

        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
