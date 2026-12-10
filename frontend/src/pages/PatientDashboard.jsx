import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { downloadAuthenticatedFile, extractErrorMessage } from '../api/client';
import PrescriptionModal from '../components/PrescriptionModal';

const STATUS_BADGE = {
  PENDING: 'bg-warning text-dark',
  CONFIRMED: 'bg-info text-dark',
  IN_PROGRESS: 'bg-primary',
  COMPLETED: 'bg-success',
  CANCELLED: 'bg-secondary',
};

const LAB_FLAG_BADGE = {
  NORMAL: 'bg-success',
  ABNORMAL: 'bg-warning text-dark',
  CRITICAL: 'bg-danger',
  PENDING_REVIEW: 'bg-secondary',
};

export default function PatientDashboard() {
  const [tab, setTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState({
    fullName: '', phone: '', dateOfBirth: '', gender: '', bloodGroup: '',
    allergies: '', chronicConditions: '', emergencyContactName: '', emergencyContactPhone: '', address: '',
  });
  const [selectedRx, setSelectedRx] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, rxRes, labRes, profRes, notifRes] = await Promise.all([
        api.get('/patient/appointments', { params: { size: 30 } }),
        api.get('/patient/prescriptions', { params: { size: 30 } }),
        api.get('/patient/lab-reports', { params: { size: 30 } }),
        api.get('/patient/profile'),
        api.get('/notifications', { params: { size: 20 } }),
      ]);
      setAppointments(apptRes.data.content || []);
      setPrescriptions(rxRes.data.content || []);
      setLabReports(labRes.data.content || []);
      setProfile((prev) => ({ ...prev, ...profRes.data }));
      setNotifications(notifRes.data.content || []);
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err, 'Failed to load dashboard data') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCancelAppointment = async (id) => {
    try {
      await api.patch(`/patient/appointments/${id}/cancel`);
      setFeedback({ type: 'info', text: 'Appointment cancelled.' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/patient/profile', profile);
      setFeedback({ type: 'success', text: 'Health profile updated! Doctors can view this during visits.' });
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleMarkAllRead = async () => {
    await api.patch('/notifications/read-all');
    loadAll();
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h2 className="fw-bold mb-0">Patient Dashboard</h2>
          <p className="text-muted small mb-0">Manage appointments, download prescriptions &amp; view lab reports from home</p>
        </div>
        <Link to="/" className="btn btn-primary btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Book New Appointment
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card cn-card cn-kpi p-3">
            <div className="small text-muted">Appointments</div>
            <div className="fs-4 fw-bold">{appointments.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card cn-card cn-kpi p-3">
            <div className="small text-muted">Prescriptions</div>
            <div className="fs-4 fw-bold">{prescriptions.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card cn-card cn-kpi p-3">
            <div className="small text-muted">Lab Reports</div>
            <div className="fs-4 fw-bold">{labReports.length}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card cn-card cn-kpi p-3">
            <div className="small text-muted">Unread Alerts</div>
            <div className="fs-4 fw-bold">{notifications.filter((n) => !n.read).length}</div>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`}>
          {feedback.text}
          <button type="button" className="btn-close" onClick={() => setFeedback({ type: '', text: '' })}></button>
        </div>
      )}

      <ul className="nav nav-pills mb-3 gap-1">
        {[
          ['appointments', 'Appointments', 'bi-calendar2-check'],
          ['prescriptions', 'Prescriptions & Care', 'bi-file-medical'],
          ['reports', 'Lab Reports', 'bi-file-earmark-medical'],
          ['profile', 'Health Profile', 'bi-person-heart'],
          ['notifications', 'Alerts', 'bi-bell'],
        ].map(([key, label, icon]) => (
          <li className="nav-item" key={key}>
            <button
              className={`nav-link ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              <i className={`bi ${icon} me-1`}></i>{label}
            </button>
          </li>
        ))}
      </ul>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : (
        <>
          {tab === 'appointments' && (
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">My Appointments</h5>
              {appointments.length === 0 ? (
                <p className="text-muted mb-0">No appointments booked yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Token</th>
                        <th>Hospital &amp; Doctor</th>
                        <th>Date &amp; Time</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((a) => (
                        <tr key={a.id}>
                          <td><span className="badge bg-dark">#{a.tokenNumber}</span></td>
                          <td>
                            <div className="fw-semibold">{a.doctorName}</div>
                            <div className="small text-muted">{a.hospitalName} • {a.specialization}</div>
                          </td>
                          <td>
                            <div>{a.appointmentDate}</div>
                            <div className="small text-muted">{a.startTime.slice(0, 5)} – {a.endTime.slice(0, 5)}</div>
                          </td>
                          <td><span className={`badge ${STATUS_BADGE[a.status] || 'bg-secondary'}`}>{a.status}</span></td>
                          <td>
                            {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleCancelAppointment(a.id)}
                              >
                                Cancel
                              </button>
                            )}
                            {a.hasPrescription && (
                              <button
                                className="btn btn-sm btn-outline-primary ms-1"
                                onClick={() => setTab('prescriptions')}
                              >
                                View Rx
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'prescriptions' && (
            <div className="row g-3">
              {prescriptions.length === 0 ? (
                <div className="col-12"><div className="card cn-card p-4 text-muted">No prescriptions issued yet.</div></div>
              ) : (
                prescriptions.map((rx) => (
                  <div className="col-md-6" key={rx.id}>
                    <div className="card cn-card p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between">
                          <span className="badge cn-badge-soft-teal">{rx.hospitalName}</span>
                          <span className="small text-muted">{rx.appointmentDate}</span>
                        </div>
                        <h6 className="fw-bold mt-2 mb-1">Dr. {rx.doctorName} ({rx.doctorSpecialization})</h6>
                        <p className="small mb-2"><strong>Diagnosis:</strong> {rx.diagnosis}</p>
                        {rx.lifestyleGuidelines && (
                          <div className="cn-care-box p-2 small mb-2">
                            <strong>What to follow:</strong> {rx.lifestyleGuidelines}
                          </div>
                        )}
                      </div>
                      <div className="d-flex gap-2 mt-2">
                        <button className="btn btn-sm btn-outline-primary" onClick={() => setSelectedRx(rx)}>
                          <i className="bi bi-eye me-1"></i>View Full Rx
                        </button>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => downloadAuthenticatedFile(`/patient/prescriptions/${rx.id}/pdf`, `carenest_rx_${rx.id}.pdf`)}
                        >
                          <i className="bi bi-file-earmark-pdf me-1"></i>Download PDF
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reports' && (
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Lab Reports (Download Online — No Hospital Visit Needed)</h5>
              {labReports.length === 0 ? (
                <p className="text-muted mb-0">No lab reports uploaded yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Test</th>
                        <th>Hospital</th>
                        <th>Result Summary</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labReports.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <div className="fw-semibold">{r.testName}</div>
                            <div className="small text-muted">{r.testCategory || 'Diagnostic'}</div>
                          </td>
                          <td className="small">{r.hospitalName}</td>
                          <td className="small">
                            <div>{r.resultSummary || '-'}</div>
                            {r.referenceRange && <div className="text-muted">Ref: {r.referenceRange}</div>}
                          </td>
                          <td><span className={`badge ${LAB_FLAG_BADGE[r.statusFlag] || 'bg-secondary'}`}>{r.statusFlag}</span></td>
                          <td>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => downloadAuthenticatedFile(`/patient/lab-reports/${r.id}/download`, r.fileName)}
                            >
                              <i className="bi bi-download me-1"></i>Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="card cn-card p-4">
              <h5 className="fw-bold mb-3">Personal Health Profile</h5>
              <form onSubmit={handleSaveProfile} className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input className="form-control" value={profile.fullName || ''} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Phone</label>
                  <input className="form-control" value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Blood Group</label>
                  <input className="form-control" placeholder="e.g. O+" value={profile.bloodGroup || ''} onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })} />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Gender</label>
                  <input className="form-control" value={profile.gender || ''} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Known Allergies</label>
                  <textarea className="form-control" rows="2" value={profile.allergies || ''} onChange={(e) => setProfile({ ...profile, allergies: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Chronic Conditions</label>
                  <textarea className="form-control" rows="2" value={profile.chronicConditions || ''} onChange={(e) => setProfile({ ...profile, chronicConditions: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Emergency Contact Name</label>
                  <input className="form-control" value={profile.emergencyContactName || ''} onChange={(e) => setProfile({ ...profile, emergencyContactName: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Emergency Contact Phone</label>
                  <input className="form-control" value={profile.emergencyContactPhone || ''} onChange={(e) => setProfile({ ...profile, emergencyContactPhone: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Address</label>
                  <input className="form-control" value={profile.address || ''} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                </div>
                <div className="col-12">
                  <button className="btn btn-primary fw-semibold">Save Health Profile</button>
                </div>
              </form>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="card cn-card p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Notifications</h5>
                <button className="btn btn-sm btn-outline-secondary" onClick={handleMarkAllRead}>Mark All Read</button>
              </div>
              {notifications.length === 0 ? (
                <p className="text-muted mb-0">No notifications yet.</p>
              ) : (
                <div className="list-group list-group-flush">
                  {notifications.map((n) => (
                    <div key={n.id} className={`list-group-item ${!n.read ? 'bg-light fw-semibold' : ''}`}>
                      <div className="d-flex justify-content-between">
                        <span>{n.title}</span>
                        <span className="badge bg-secondary">{n.type}</span>
                      </div>
                      <div className="small text-muted">{n.message}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <PrescriptionModal prescription={selectedRx} onClose={() => setSelectedRx(null)} pdfBasePath="/patient/prescriptions" />
    </div>
  );
}
