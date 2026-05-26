import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import Header from '../components/Header'

export default function CertificatePage() {
  const location = useLocation()
  const certificate = location.state?.certificate

  if (!certificate) {
    return (
      <div className="dashboard-body">
        <Header />
        <div className="card">
          <h2>Certificate preview unavailable</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Please generate a certificate from the module page first.
          </p>
          <Link to="/dashboard" className="button button-secondary" style={{ marginTop: 16 }}>
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-body">
      <Header />
      <div className="card certificate-sheet">
        <h2>Certificate of Completion</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: 10 }}>
          Awarded to <strong>{certificate.userName}</strong> for successfully progressing through
          <strong> {certificate.moduleTitle}</strong>.
        </p>

        <div className="certificate-footer">
          <div>
            <p>Issued</p>
            <strong>{new Date(certificate.issuedAt).toLocaleDateString()}</strong>
          </div>
          <div>
            <p>Certificate ID</p>
            <strong>{certificate.certificateId}</strong>
          </div>
          <div>
            <p>Download</p>
            <strong>PDF ready</strong>
          </div>
        </div>

        <div style={{ marginTop: 28 }}>
          <Link to="/dashboard" className="button button-primary">
            Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
