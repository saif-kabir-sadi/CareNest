import { useCallback, useEffect, useState } from 'react';
import api, { downloadAuthenticatedFile, extractErrorMessage } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';

export default function LabDashboard() {
  const [patients, setPatients] = useState([]);
  const [reports, setReports] = useState([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [form, setForm] = useState({
    patientId: '',
    testName: '',
    testCategory: 'Blood / Hematology',
    resultSummary: '',
    referenceRange: '',
    statusFlag: 'NORMAL',
    remarks: '',
  });
  const [file, setFile] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);

  const debouncedSearch = useDebounce(patientSearch, 300);

  const loadReports = useCallback(async () => {
    try {
      const res = await api.get('/lab/reports', { params: { size: 30 } });
      setReports(res.data.content || []);
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    api.get('/lab/patients', { params: { search: debouncedSearch || undefined, size: 25 } })
      .then((res) => {
        const list = res.data.content || [];
        setPatients(list);
        if (list.length > 0 && !form.patientId) {
          setForm((prev) => ({ ...prev, patientId: String(list[0].id) }));
        }
      })
      .catch(() => {});
  }, [debouncedSearch, form.patientId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setFeedback({ type: 'warning', text: 'Please select a PDF, PNG, or JPG lab report file.' });
      return;
    }

    setUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('patientId', form.patientId);
      fd.append('testName', form.testName);
      fd.append('testCategory', form.testCategory);
      fd.append('resultSummary', form.resultSummary);
      fd.append('referenceRange', form.referenceRange);
      fd.append('statusFlag', form.statusFlag);
      fd.append('remarks', form.remarks);
      fd.append('file', file);

      await api.post('/lab/reports', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFeedback({ type: 'success', text: 'Lab report uploaded! Patient has been notified on their dashboard.' });
      setForm((prev) => ({
        ...prev,
        testName: '',
        resultSummary: '',
        referenceRange: '',
        remarks: '',
      }));
      setFile(null);
      loadReports();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err, 'Upload failed') });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-3">
        <h2 className="fw-bold mb-0">Lab Assistant Portal</h2>
        <p className="text-muted small mb-0">
          Upload diagnostic reports directly to patient accounts so they never need to return just to collect reports
        </p>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`}>
          {feedback.text}
          <button type="button" className="btn-close" onClick={() => setFeedback({ type: '', text: '' })}></button>
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card cn-card p-3">
            <h5 className="fw-bold mb-3">Upload Lab Report</h5>
            <form onSubmit={handleUpload} className="row g-2">
              <div className="col-12">
                <label className="form-label small fw-semibold">Filter Patient</label>
                <input
                  className="form-control form-control-sm mb-1"
                  placeholder="Search patient name or email..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                />
                <select
                  className="form-select form-select-sm"
                  value={form.patientId}
                  onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  required
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.fullName} ({p.email})</option>
                  ))}
                </select>
              </div>
              <div className="col-7">
                <label className="form-label small fw-semibold">Test Name *</label>
                <input className="form-control form-control-sm" placeholder="e.g. CBC, Lipid Profile" required value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} />
              </div>
              <div className="col-5">
                <label className="form-label small fw-semibold">Status Flag</label>
                <select className="form-select form-select-sm" value={form.statusFlag} onChange={(e) => setForm({ ...form, statusFlag: e.target.value })}>
                  <option value="NORMAL">NORMAL</option>
                  <option value="ABNORMAL">ABNORMAL</option>
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                </select>
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Category</label>
                <input className="form-control form-control-sm" value={form.testCategory} onChange={(e) => setForm({ ...form, testCategory: e.target.value })} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Reference Range</label>
                <input className="form-control form-control-sm" placeholder="e.g. 4.5 - 11.0" value={form.referenceRange} onChange={(e) => setForm({ ...form, referenceRange: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Result Summary</label>
                <textarea className="form-control form-control-sm" rows="2" value={form.resultSummary} onChange={(e) => setForm({ ...form, resultSummary: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Report File (PDF / PNG / JPG) *</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  className="form-control form-control-sm"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <div className="col-12 d-grid mt-2">
                <button className="btn btn-primary fw-semibold" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload & Notify Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card cn-card p-3">
            <h5 id="reports" className="fw-bold mb-3">Recently Uploaded Reports ({reports.length})</h5>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Test</th>
                    <th>Flag</th>
                    <th>File</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id}>
                      <td>{r.patientName}</td>
                      <td>
                        <div className="fw-semibold">{r.testName}</div>
                        <div className="small text-muted">{r.resultSummary}</div>
                      </td>
                      <td><span className="badge bg-info text-dark">{r.statusFlag}</span></td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => downloadAuthenticatedFile(`/lab/reports/${r.id}/download`, r.fileName)}
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
