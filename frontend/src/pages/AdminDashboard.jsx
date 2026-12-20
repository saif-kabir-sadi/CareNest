import { useCallback, useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../api/client';

export default function AdminDashboard() {
  const [hospitals, setHospitals] = useState([]);
  const [hospForm, setHospForm] = useState({
    name: '', code: '', address: '', city: 'Dhaka', phone: '', email: '', description: '', emergencyAvailable: true,
  });
  const [commForm, setCommForm] = useState({
    hospitalId: '', fullName: '', email: '', password: '', phone: '',
  });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadHospitals = useCallback(async () => {
    try {
      const res = await api.get('/public/hospitals', { params: { size: 50 } });
      const list = res.data.content || [];
      setHospitals(list);
      if (list.length > 0 && !commForm.hospitalId) {
        setCommForm((prev) => ({ ...prev, hospitalId: String(list[0].id) }));
      }
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  }, [commForm.hospitalId]);

  useEffect(() => {
    loadHospitals();
  }, [loadHospitals]);

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/hospitals', hospForm);
      setFeedback({ type: 'success', text: 'Hospital created!' });
      setHospForm({ name: '', code: '', address: '', city: 'Dhaka', phone: '', email: '', description: '', emergencyAvailable: true });
      loadHospitals();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleCreateCommittee = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/hospitals/${commForm.hospitalId}/committee`, {
        fullName: commForm.fullName,
        email: commForm.email,
        password: commForm.password,
        phone: commForm.phone,
      });
      setFeedback({ type: 'success', text: 'Hospital Committee account provisioned!' });
      setCommForm((prev) => ({ ...prev, fullName: '', email: '', password: '', phone: '' }));
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-1">Platform Admin Portal</h2>
      <p className="text-muted small mb-4">Onboard hospitals and assign Hospital Committee administrators</p>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`}>
          {feedback.text}
          <button type="button" className="btn-close" onClick={() => setFeedback({ type: '', text: '' })}></button>
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="card cn-card p-3 h-100">
            <h5 className="fw-bold mb-3">Register New Hospital</h5>
            <form onSubmit={handleCreateHospital} className="row g-2">
              <div className="col-8">
                <input className="form-control form-control-sm" placeholder="Hospital Name *" required value={hospForm.name} onChange={(e) => setHospForm({ ...hospForm, name: e.target.value })} />
              </div>
              <div className="col-4">
                <input className="form-control form-control-sm" placeholder="Code (CN-03) *" required value={hospForm.code} onChange={(e) => setHospForm({ ...hospForm, code: e.target.value })} />
              </div>
              <div className="col-8">
                <input className="form-control form-control-sm" placeholder="Address *" required value={hospForm.address} onChange={(e) => setHospForm({ ...hospForm, address: e.target.value })} />
              </div>
              <div className="col-4">
                <input className="form-control form-control-sm" placeholder="City *" required value={hospForm.city} onChange={(e) => setHospForm({ ...hospForm, city: e.target.value })} />
              </div>
              <div className="col-6">
                <input className="form-control form-control-sm" placeholder="Phone *" required value={hospForm.phone} onChange={(e) => setHospForm({ ...hospForm, phone: e.target.value })} />
              </div>
              <div className="col-6">
                <input type="email" className="form-control form-control-sm" placeholder="Email" value={hospForm.email} onChange={(e) => setHospForm({ ...hospForm, email: e.target.value })} />
              </div>
              <div className="col-12">
                <textarea className="form-control form-control-sm" rows="2" placeholder="Description" value={hospForm.description} onChange={(e) => setHospForm({ ...hospForm, description: e.target.value })} />
              </div>
              <div className="col-12 d-grid">
                <button className="btn btn-primary btn-sm fw-semibold">Create Hospital</button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card cn-card p-3 h-100">
            <h5 id="committee" className="fw-bold mb-3">Provision Hospital Committee Account</h5>
            <form onSubmit={handleCreateCommittee} className="row g-2">
              <div className="col-12">
                <label className="form-label small fw-semibold">Target Hospital</label>
                <select className="form-select form-select-sm" value={commForm.hospitalId} onChange={(e) => setCommForm({ ...commForm, hospitalId: e.target.value })} required>
                  {hospitals.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.city})</option>)}
                </select>
              </div>
              <div className="col-12">
                <input className="form-control form-control-sm" placeholder="Committee Admin Name *" required value={commForm.fullName} onChange={(e) => setCommForm({ ...commForm, fullName: e.target.value })} />
              </div>
              <div className="col-6">
                <input type="email" className="form-control form-control-sm" placeholder="Email *" required value={commForm.email} onChange={(e) => setCommForm({ ...commForm, email: e.target.value })} />
              </div>
              <div className="col-6">
                <input type="password" className="form-control form-control-sm" placeholder="Password *" minLength={6} required value={commForm.password} onChange={(e) => setCommForm({ ...commForm, password: e.target.value })} />
              </div>
              <div className="col-12 d-grid mt-2">
                <button className="btn btn-outline-primary btn-sm fw-semibold">Add Committee Member</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="card cn-card p-3">
        <h5 id="hospitals" className="fw-bold mb-3">Registered Hospitals ({hospitals.length})</h5>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>City</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => (
                <tr key={h.id}>
                  <td><span className="badge bg-dark">{h.code}</span></td>
                  <td className="fw-semibold">{h.name}</td>
                  <td>{h.city}</td>
                  <td className="small">{h.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
