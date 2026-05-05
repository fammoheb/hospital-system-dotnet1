import './PolicyPages.css';

function TermsOfServicePage() {
  return (
    <div className="policy-page">
      <div className="policy-hero">
        <h1>Terms of Service</h1>
        <p>Last updated: January 2025</p>
      </div>

      <div className="policy-container">

        <section className="policy-section">
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using the Hospital Management System, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the system.</p>
        </section>

        <section className="policy-section">
          <h2>2. User Accounts</h2>
          <ul>
            <li>You must provide accurate and complete information when registering.</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
            <li>You must notify us immediately of any unauthorized use of your account.</li>
            <li>One account per person — creating multiple accounts is not permitted.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>3. Permitted Use</h2>
          <p>This system is intended for legitimate hospital management purposes only. You agree to use it solely for:</p>
          <ul>
            <li>Managing your medical profile and appointments (patients).</li>
            <li>Managing your professional profile and patient appointments (doctors).</li>
            <li>Administering the hospital system (administrators).</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>4. Prohibited Activities</h2>
          <p>You must not:</p>
          <ul>
            <li>Access other users' data without authorization.</li>
            <li>Attempt to bypass authentication or security measures.</li>
            <li>Submit false or misleading medical information.</li>
            <li>Use the system for any unlawful purpose.</li>
            <li>Interfere with the operation of the system or its servers.</li>
          </ul>
        </section>

        <section className="policy-section">
          <h2>5. Medical Disclaimer</h2>
          <p>This system is a <strong>management tool only</strong> and does not provide medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider with any questions you may have regarding a medical condition.</p>
        </section>

        <section className="policy-section">
          <h2>6. Account Termination</h2>
          <p>We reserve the right to suspend or terminate accounts that violate these terms, provide false information, or engage in behavior that disrupts the system or harms other users.</p>
        </section>

        <section className="policy-section">
          <h2>7. Changes to Terms</h2>
          <p>We may update these Terms of Service from time to time. Continued use of the system after changes are posted constitutes your acceptance of the updated terms.</p>
        </section>

        <section className="policy-section">
          <h2>8. Contact Us</h2>
          <p>If you have any questions about these Terms of Service, please contact us:</p>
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

export default TermsOfServicePage;
