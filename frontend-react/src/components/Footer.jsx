// ─────────────────────────────────────────────────────────────
// Footer.jsx — Site footer displayed at the bottom of every page.
// Contains quick links, contact info, emergency number, and legal links.
// ─────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
  // Get the current year dynamically so the copyright never goes stale
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Column 1: Brand and tagline */}
        <div className="footer-col">
          <div className="footer-logo">🏥 Hospital Management</div>
          <p className="footer-tagline">
            Delivering efficient and compassionate healthcare management for doctors, patients, and staff.
          </p>
        </div>

        {/* Column 2: Quick navigation links using <a> tags (plain HTML for simplicity) */}
        <div className="footer-col">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><a href="/doctors">Doctors</a></li>
            <li><a href="/appointments">Appointments</a></li>
            <li><a href="/departments">Departments</a></li>
            <li><a href="/register">Register</a></li>
          </ul>
        </div>

        {/* Column 3: Contact information */}
        <div className="footer-col">
          <h4 className="footer-heading">Contact Us</h4>
          <ul className="footer-contact">
            <li>📍 Sheraton El Mataar, Cairo</li>
            <li>📞 01227404383</li>
            <li>✉️ support@hospitalms.com</li>
            <li>🕐 Mon – Fri: 8:00 AM – 6:00 PM</li>
          </ul>
        </div>

        {/* Column 4: Emergency call number */}
        <div className="footer-col">
          <h4 className="footer-heading">Emergency</h4>
          <div className="footer-emergency">
            <div className="emergency-number">🚨 123</div>
            <p>For life-threatening emergencies, call emergency services immediately.</p>
          </div>
        </div>

      </div>

      {/* Bottom bar: copyright + legal links */}
      <div className="footer-bottom">
        <p>© {year} Hospital Management System. All rights reserved.</p>
        <div className="footer-bottom-links">
          {/* Use React Router Link so navigation doesn't cause a full page reload */}
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-of-service">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
