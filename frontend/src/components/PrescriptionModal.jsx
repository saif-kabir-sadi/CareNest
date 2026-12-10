import { downloadAuthenticatedFile } from '../api/client';

export default function PrescriptionModal({ prescription, onClose, pdfBasePath = '/patient/prescriptions' }) {
  if (!prescription) return null;

  const handleDownloadPdf = async () => {
    await downloadAuthenticatedFile(
      `${pdfBasePath}/${prescription.id}/pdf`,
      `carenest_prescription_${prescription.id}.pdf`
    );
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header text-white" style={{ backgroundColor: '#0b3b60' }}>
            <div>
              <h5 className="modal-title mb-0">{prescription.hospitalName} — Digital Prescription</h5>
              <small className="text-info">{prescription.hospitalAddress} | {prescription.hospitalPhone}</small>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <div className="p-3 bg-light rounded border">
                  <div className="small text-muted">Physician</div>
                  <div className="fw-bold">Dr. {prescription.doctorName}</div>
                  <div className="small">{prescription.doctorSpecialization} ({prescription.doctorQualification})</div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="p-3 bg-light rounded border">
                  <div className="small text-muted">Patient &amp; Visit</div>
                  <div className="fw-bold">{prescription.patientName}</div>
                  <div className="small">Visit Date: {prescription.appointmentDate} | Rx #{prescription.id}</div>
                </div>
              </div>
            </div>

            <div className="mb-3">
              <h6 className="fw-bold text-primary mb-1">Diagnosis</h6>
              <p className="mb-1">{prescription.diagnosis}</p>
              {prescription.clinicalNotes && (
                <p className="small text-muted mb-0"><strong>Clinical Notes:</strong> {prescription.clinicalNotes}</p>
              )}
            </div>

            <h6 className="fw-bold text-primary mb-2">Rx — Medications</h6>
            <div className="table-responsive mb-3">
              <table className="table table-sm table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Instruction</th>
                  </tr>
                </thead>
                <tbody>
                  {(prescription.medications || []).map((m, idx) => (
                    <tr key={idx}>
                      <td className="fw-semibold">{m.name}</td>
                      <td>{m.dosage}</td>
                      <td>{m.frequency}</td>
                      <td>{m.duration}</td>
                      <td>{m.instruction || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="cn-care-box p-3">
              <h6 className="fw-bold mb-2" style={{ color: '#0b3b60' }}>
                <i className="bi bi-heart-pulse me-2"></i>Care &amp; Lifestyle Guidelines (What to Follow)
              </h6>
              {prescription.lifestyleGuidelines && (
                <p className="mb-1 small"><strong>Daily Routine / Lifestyle:</strong> {prescription.lifestyleGuidelines}</p>
              )}
              {prescription.dietaryAdvice && (
                <p className="mb-1 small"><strong>Dietary Advice:</strong> {prescription.dietaryAdvice}</p>
              )}
              {prescription.precautions && (
                <p className="mb-1 small"><strong>Precautions &amp; Warning Signs:</strong> {prescription.precautions}</p>
              )}
              {prescription.recommendedTests && (
                <p className="mb-1 small"><strong>Recommended Tests:</strong> {prescription.recommendedTests}</p>
              )}
              {prescription.followUpDate && (
                <p className="mb-0 small"><strong>Next Follow-Up Date:</strong> <span className="badge bg-info text-dark">{prescription.followUpDate}</span></p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn btn-outline-secondary" onClick={onClose}>Close</button>
            <button className="btn btn-primary" onClick={handleDownloadPdf}>
              <i className="bi bi-file-earmark-pdf me-1"></i>Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
