import './PolicyPages.css';

function PrivacyPolicyPage() {
  return (
    <div className="policy-page">
      <div className="policy-hero">
        <h1>Privacy Policy</h1>
        <p>Last updated: January 2025</p>
      </div>

      <div className="policy-container">

        <section className="policy-section">
          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly when you register or use our system:</p>
          <ul>
            <li><strong>Personal Information:</strong> Full name, email address, date of birth, and address.</li>
            <li><strong>Medical Information:</strong> Blood type, appointment history, and doctor assignments.</li>
            <li><strong>Account Credentials:</strong> Email and encrypted password (we never store plain-text passwords).</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>2. How We Use Your Information</h2>
          <p>Your information is used solely to provide hospital management services:</p>
          <ul>
            <li>Managing your patient or doctor profile within the system.</li>
            <li>Scheduling and tracking appointments between doctors and patients.</li>
            <li>Sending important notifications about your appointments.</li>
            <li>Maintaining secure access to your account.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>3. Data Security</h2>
          <p>We take the security of your data seriously:</p>
          <ul>
            <li>All passwords are hashed using SHA-256 encryption and are never stored in plain text.</li>
            <li>Authentication is handled via secure JWT tokens with a 24-hour expiry.</li>
            <li>Access to patient and doctor data is role-restricted — only authorized personnel can view sensitive records.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>4. Data Sharing</h2>
          <p>We do <strong>not</strong> sell, trade, or share your personal or medical information with any third parties. Your data is only accessible to:</p>
          <ul>
            <li>Yourself (your own profile and records).</li>
            <li>Doctors assigned to your appointments.</li>
            <li>System administrators for management purposes.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>5. Data Retention</h2>
          <p>Your data is retained as long as your account is active. If you delete your patient or doctor profile, your associated records are removed from the system. You may contact us to request full account deletion.</p>
        </section>

        <section className="policy-section">
          <h2>6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access and update your personal information through your profile page.</li>
            <li>Request deletion of your account and associated data.</li>
            <li>Contact us with any privacy concerns.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>7. Contact Us</h2>
          <p>For any privacy-related questions or concerns, reach us at:</p>
          <ul>
            <li>📍 Sheraton El Mataar, Cairo</li>
            <li>📞 01227404383</li>
            <li>✉️ support@hospitalms.com</li>
          </ul>
        </section>

      </div>
    </div>
  );
}

export default PrivacyPolicyPage;
