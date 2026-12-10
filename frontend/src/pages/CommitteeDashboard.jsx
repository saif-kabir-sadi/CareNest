import { useCallback, useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../api/client';

const DAYS = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

export default function CommitteeDashboard() {
  const [tab, setTab] = useState('appointments');
  const [overview, setOverview] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [labAssistants, setLabAssistants] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [docForm, setDocForm] = useState({
    fullName: '', email: '', password: '', phone: '', specialization: '',
    qualification: '', licenseNumber: '', experienceYears: 5, consultationFee: 1000, chamberRoom: '', bio: '',
  });
  const [labForm, setLabForm] = useState({ fullName: '', email: '', password: '', phone: '' });
  const [schedForm, setSchedForm] = useState({
    doctorId: '', dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '13:00', slotDurationMinutes: 20, maxPatientsPerSlot: 2,
  });

  const loadAll = useCallback(async () => {
    try {
      const [ovRes, docRes, labRes, apptRes, repRes] = await Promise.all([
        api.get('/committee/overview'),
        api.get('/committee/doctors', { params: { size: 50 } }),
        api.get('/committee/lab-assistants', { params: { size: 50 } }),
        api.get('/committee/appointments', { params: { size: 50 } }),
        api.get('/committee/lab-reports', { params: { size: 30 } }),
      ]);
      setOverview(ovRes.data);
      const docList = docRes.data.content || [];
      setDoctors(docList);
      if (docList.length > 0 && !schedForm.doctorId) {
        setSchedForm((prev) => ({ ...prev, doctorId: String(docList[0].id) }));
      }
      setLabAssistants(labRes.data.content || []);
      setAppointments(apptRes.data.content || []);
      setLabReports(repRes.data.content || []);
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err, 'Failed to load committee data') });
    }
  }, [schedForm.doctorId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/committee/doctors', docForm);
      setFeedback({ type: 'success', text: 'Doctor added to hospital!' });
      setDocForm({
        fullName: '', email: '', password: '', phone: '', specialization: '',
        qualification: '', licenseNumber: '', experienceYears: 5, consultationFee: 1000, chamberRoom: '', bio: '',
      });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleToggleDoctor = async (doc) => {
    await api.patch(`/committee/doctors/${doc.id}/status`, { active: !doc.active });
    loadAll();
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/committee/doctors/${schedForm.doctorId}/schedules`, {
        dayOfWeek: schedForm.dayOfWeek,
        startTime: schedForm.startTime.length === 5 ? `${schedForm.startTime}:00` : schedForm.startTime,
        endTime: schedForm.endTime.length === 5 ? `${schedForm.endTime}:00` : schedForm.endTime,
        slotDurationMinutes: schedForm.slotDurationMinutes,
        maxPatientsPerSlot: schedForm.maxPatientsPerSlot,
      });
      setFeedback({ type: 'success', text: 'Schedule assigned to doctor!' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleAddLabAssistant = async (e) => {
    e.preventDefault();
    try {
      await api.post('/committee/lab-assistants', labForm);
      setFeedback({ type: 'success', text: 'Lab assistant added!' });
      setLabForm({ fullName: '', email: '', password: '', phone: '' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleUpdateApptStatus = async (id, status) => {
    await api.patch(`/committee/appointments/${id}/status`, { status });
    loadAll();
  };

  return (
    <div className="container py-4">
      <div className="mb-3">
        <h2 className="fw-bold mb-0">{overview?.hospitalName || 'Hospital Committee Portal'}</h2>
        <p className="text-muted small mb-0">Manage hospital doctors, chamber schedules, lab assistants, and appointments</p>
      </div>

      {overview && (
        <div className="row g-3 mb-4">
          {[
            ['Active Doctors', overview.activeDoctors],
            ['Lab Assistants', overview.activeLabAssistants],
            ['Schedule Blocks', overview.activeScheduleBlocks],
            ['Today Visits', overview.todayAppointments],
            ['Pending Appts', overview.pendingAppointments],
            ['Lab Reports', overview.totalLabReports],
          ].map(([label, val]) => (
            <div className="col-6 col-md-4 col-lg-2" key={label}>
              <div className="card cn-card cn-kpi p-3">
                <div className="small text-muted">{label}</div>
                <div className="fs-4 fw-bold">{val}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`}>
          {feedback.text}
          <button type="button" className="btn-close" onClick={() => setFeedback({ type: '', text: '' })}></button>
        </div>
      )}

      <ul className="nav nav-pills mb-3 gap-1">
        {[
          ['appointments', 'Appointments'],
          ['doctors', 'Doctors & Schedules'],
          ['lab', 'Lab Assistants'],
          ['reports', 'Uploaded Lab Reports'],
        ].map(([k, label]) => (
          <li className="nav-item" key={k}>
            <button className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{label}</button>
          </li>
        ))}
      </ul>

      {tab === 'appointments' && (
        <div className="card cn-card p-3">
          <h5 className="fw-bold mb-3">Hospital Appointments</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td><span className="badge bg-dark">#{a.tokenNumber}</span></td>
                    <td>{a.patientName}</td>
                    <td>{a.doctorName} <span className="small text-muted">({a.specialization})</span></td>
                    <td className="small">{a.appointmentDate} {a.startTime.slice(0, 5)}</td>
                    <td><span className="badge bg-info text-dark">{a.status}</span></td>
                    <td className="d-flex gap-1">
                      {a.status === 'PENDING' && (
                        <button className="btn btn-sm btn-success" onClick={() => handleUpdateApptStatus(a.id, 'CONFIRMED')}>
                          Confirm
                        </button>
                      )}
                      {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleUpdateApptStatus(a.id, 'CANCELLED')}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="card cn-card p-3 mb-3">
              <h5 className="fw-bold mb-3">Add New Doctor</h5>
              <form onSubmit={handleAddDoctor} className="row g-2">
                <div className="col-12">
                  <input className="form-control form-control-sm" placeholder="Full Name *" required value={docForm.fullName} onChange={(e) => setDocForm({ ...docForm, fullName: e.target.value })} />
                </div>
                <div className="col-6">
                  <input type="email" className="form-control form-control-sm" placeholder="Email *" required value={docForm.email} onChange={(e) => setDocForm({ ...docForm, email: e.target.value })} />
                </div>
                <div className="col-6">
                  <input type="password" className="form-control form-control-sm" placeholder="Password *" minLength={6} required value={docForm.password} onChange={(e) => setDocForm({ ...docForm, password: e.target.value })} />
                </div>
                <div className="col-6">
                  <input className="form-control form-control-sm" placeholder="Specialization *" required value={docForm.specialization} onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })} />
                </div>
                <div className="col-6">
                  <input className="form-control form-control-sm" placeholder="Qualification" value={docForm.qualification} onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })} />
                </div>
                <div className="col-4">
                  <input type="number" className="form-control form-control-sm" placeholder="Exp (yrs)" value={docForm.experienceYears} onChange={(e) => setDocForm({ ...docForm, experienceYears: Number(e.target.value) })} />
                </div>
                <div className="col-4">
                  <input type="number" className="form-control form-control-sm" placeholder="Fee *" required value={docForm.consultationFee} onChange={(e) => setDocForm({ ...docForm, consultationFee: Number(e.target.value) })} />
                </div>
                <div className="col-4">
                  <input className="form-control form-control-sm" placeholder="Room" value={docForm.chamberRoom} onChange={(e) => setDocForm({ ...docForm, chamberRoom: e.target.value })} />
                </div>
                <div className="col-12 d-grid mt-2">
                  <button className="btn btn-primary btn-sm fw-semibold">Add Doctor</button>
                </div>
              </form>
            </div>

            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Assign Doctor Schedule</h5>
              <form onSubmit={handleAddSchedule} className="row g-2">
                <div className="col-12">
                  <select className="form-select form-select-sm" value={schedForm.doctorId} onChange={(e) => setSchedForm({ ...schedForm, doctorId: e.target.value })} required>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} ({d.specialization})</option>)}
                  </select>
                </div>
                <div className="col-4">
                  <select className="form-select form-select-sm" value={schedForm.dayOfWeek} onChange={(e) => setSchedForm({ ...schedForm, dayOfWeek: e.target.value })}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="col-4">
                  <input type="time" className="form-control form-control-sm" value={schedForm.startTime} onChange={(e) => setSchedForm({ ...schedForm, startTime: e.target.value })} />
                </div>
                <div className="col-4">
                  <input type="time" className="form-control form-control-sm" value={schedForm.endTime} onChange={(e) => setSchedForm({ ...schedForm, endTime: e.target.value })} />
                </div>
                <div className="col-12 d-grid mt-2">
                  <button className="btn btn-outline-primary btn-sm fw-semibold">Assign Schedule</button>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Hospital Doctors ({doctors.length})</h5>
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialty</th>
                      <th>Fee / Room</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <div className="fw-semibold">{d.fullName}</div>
                          <div className="small text-muted">{d.email}</div>
                        </td>
                        <td className="small">{d.specialization}<br />{d.qualification}</td>
                        <td className="small">৳{d.consultationFee}<br />{d.chamberRoom || '-'}</td>
                        <td>
                          <button
                            className={`btn btn-sm ${d.active ? 'btn-success' : 'btn-secondary'}`}
                            onClick={() => handleToggleDoctor(d)}
                          >
                            {d.active ? 'Active' : 'Inactive'}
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
      )}

      {tab === 'lab' && (
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Add Lab Assistant</h5>
              <form onSubmit={handleAddLabAssistant} className="row g-2">
                <div className="col-12">
                  <input className="form-control" placeholder="Full Name *" required value={labForm.fullName} onChange={(e) => setLabForm({ ...labForm, fullName: e.target.value })} />
                </div>
                <div className="col-12">
                  <input type="email" className="form-control" placeholder="Email *" required value={labForm.email} onChange={(e) => setLabForm({ ...labForm, email: e.target.value })} />
                </div>
                <div className="col-12">
                  <input type="password" className="form-control" placeholder="Password *" minLength={6} required value={labForm.password} onChange={(e) => setLabForm({ ...labForm, password: e.target.value })} />
                </div>
                <div className="col-12">
                  <input className="form-control" placeholder="Phone" value={labForm.phone} onChange={(e) => setLabForm({ ...labForm, phone: e.target.value })} />
                </div>
                <div className="col-12 d-grid">
                  <button className="btn btn-primary fw-semibold">Add Lab Assistant</button>
                </div>
              </form>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Hospital Lab Assistants ({labAssistants.length})</h5>
              <ul className="list-group list-group-flush">
                {labAssistants.map((l) => (
                  <li className="list-group-item d-flex justify-content-between" key={l.id}>
                    <div>
                      <div className="fw-semibold">{l.fullName}</div>
                      <div className="small text-muted">{l.email} • {l.phone || 'N/A'}</div>
                    </div>
                    <span className="badge bg-success align-self-center">ACTIVE</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="card cn-card p-3">
          <h5 className="fw-bold mb-3">Hospital Lab Reports Audit</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Test Name</th>
                  <th>Flag</th>
                  <th>Uploaded By</th>
                </tr>
              </thead>
              <tbody>
                {labReports.map((r) => (
                  <tr key={r.id}>
                    <td>{r.patientName}</td>
                    <td>{r.testName}</td>
                    <td><span className="badge bg-secondary">{r.statusFlag}</span></td>
                    <td className="small">{r.uploadedByName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
