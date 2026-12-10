import { useCallback, useEffect, useState } from 'react';
import api, { downloadAuthenticatedFile, extractErrorMessage } from '../api/client';
import PrescriptionModal from '../components/PrescriptionModal';

const DAYS = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

export default function DoctorDashboard() {
  const [tab, setTab] = useState('appointments');
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedRx, setSelectedRx] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Consultation modal
  const [clinicalSummary, setClinicalSummary] = useState(null);
  const [rxForm, setRxForm] = useState({
    diagnosis: '',
    clinicalNotes: '',
    lifestyleGuidelines: '',
    dietaryAdvice: '',
    precautions: '',
    recommendedTests: '',
    followUpDate: '',
    medications: [{ name: '', dosage: '', frequency: '1+0+1', duration: '7 days', instruction: 'After meal' }],
  });

  // Schedule form
  const [schedForm, setSchedForm] = useState({
    dayOfWeek: 'MONDAY',
    startTime: '09:00',
    endTime: '12:00',
    slotDurationMinutes: 20,
    maxPatientsPerSlot: 2,
  });

  const loadData = useCallback(async () => {
    try {
      const [profRes, apptRes, schedRes, rxRes] = await Promise.all([
        api.get('/doctor/profile'),
        api.get('/doctor/appointments', { params: { size: 40 } }),
        api.get('/doctor/schedules'),
        api.get('/doctor/prescriptions', { params: { size: 30 } }),
      ]);
      setProfile(profRes.data);
      setAppointments(apptRes.data.content || []);
      setSchedules(schedRes.data || []);
      setPrescriptions(rxRes.data.content || []);
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err, 'Failed to load doctor dashboard') });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openConsultModal = async (appointmentId) => {
    try {
      const res = await api.get(`/doctor/appointments/${appointmentId}/patient-summary`);
      setClinicalSummary(res.data);
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const addMedRow = () => {
    setRxForm((prev) => ({
      ...prev,
      medications: [...prev.medications, { name: '', dosage: '', frequency: '1+0+1', duration: '7 days', instruction: '' }],
    }));
  };

  const updateMedRow = (idx, field, value) => {
    setRxForm((prev) => ({
      ...prev,
      medications: prev.medications.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    }));
  };

  const removeMedRow = (idx) => {
    setRxForm((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...rxForm,
        followUpDate: rxForm.followUpDate || null,
      };
      await api.post(`/doctor/appointments/${clinicalSummary.appointment.id}/prescription`, payload);
      setFeedback({ type: 'success', text: 'Prescription & care guidelines shared with patient!' });
      setClinicalSummary(null);
      setRxForm({
        diagnosis: '', clinicalNotes: '', lifestyleGuidelines: '', dietaryAdvice: '',
        precautions: '', recommendedTests: '', followUpDate: '',
        medications: [{ name: '', dosage: '', frequency: '1+0+1', duration: '7 days', instruction: 'After meal' }],
      });
      loadData();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctor/schedules', {
        ...schedForm,
        startTime: schedForm.startTime.length === 5 ? `${schedForm.startTime}:00` : schedForm.startTime,
        endTime: schedForm.endTime.length === 5 ? `${schedForm.endTime}:00` : schedForm.endTime,
      });
      setFeedback({ type: 'success', text: 'Schedule block added!' });
      loadData();
    } catch (err) {
      setFeedback({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const handleDeleteSchedule = async (id) => {
    await api.delete(`/doctor/schedules/${id}`);
    loadData();
  };

  return (
    <div className="container py-4">
      {profile && (
        <div className="card cn-card p-3 mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center">
            <div>
              <span className="badge cn-badge-soft-teal mb-1">{profile.hospitalName} • {profile.specialization}</span>
              <h3 className="fw-bold mb-0">{profile.fullName}</h3>
              <div className="small text-muted">{profile.qualification} | Chamber: {profile.chamberRoom || 'TBD'}</div>
            </div>
            <div className="text-end">
              <div className="small text-muted">Pending / Confirmed Visits</div>
              <div className="fs-4 fw-bold text-primary">
                {appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED').length}
              </div>
            </div>
          </div>
        </div>
      )}

      {feedback.text && (
        <div className={`alert alert-${feedback.type} alert-dismissible`}>
          {feedback.text}
          <button type="button" className="btn-close" onClick={() => setFeedback({ type: '', text: '' })}></button>
        </div>
      )}

      <ul className="nav nav-pills mb-3 gap-1">
        <li className="nav-item">
          <button className={`nav-link ${tab === 'appointments' ? 'active' : ''}`} onClick={() => setTab('appointments')}>
            Appointments Queue
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'schedules' ? 'active' : ''}`} onClick={() => setTab('schedules')}>
            My Schedules
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'prescriptions' ? 'active' : ''}`} onClick={() => setTab('prescriptions')}>
            Issued Prescriptions
          </button>
        </li>
      </ul>

      {tab === 'appointments' && (
        <div className="card cn-card p-3">
          <h5 className="fw-bold mb-3">Patient Queue</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Date &amp; Slot</th>
                  <th>Symptoms</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td><span className="badge bg-dark">#{a.tokenNumber}</span></td>
                    <td>
                      <div className="fw-semibold">{a.patientName}</div>
                      <div className="small text-muted">{a.patientEmail}</div>
                    </td>
                    <td className="small">{a.appointmentDate}<br />{a.startTime.slice(0, 5)}–{a.endTime.slice(0, 5)}</td>
                    <td className="small">{a.symptoms || '-'}</td>
                    <td><span className="badge bg-info text-dark">{a.status}</span></td>
                    <td>
                      <button className="btn btn-sm btn-primary" onClick={() => openConsultModal(a.id)}>
                        <i className="bi bi-clipboard2-pulse me-1"></i>
                        {a.hasPrescription ? 'View Summary' : 'Consult & Prescribe'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'schedules' && (
        <div className="row g-3">
          <div className="col-lg-5">
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Add Chamber Schedule</h5>
              <form onSubmit={handleAddSchedule} className="row g-2">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Day of Week</label>
                  <select className="form-select" value={schedForm.dayOfWeek} onChange={(e) => setSchedForm({ ...schedForm, dayOfWeek: e.target.value })}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Start Time</label>
                  <input type="time" className="form-control" value={schedForm.startTime} onChange={(e) => setSchedForm({ ...schedForm, startTime: e.target.value })} required />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">End Time</label>
                  <input type="time" className="form-control" value={schedForm.endTime} onChange={(e) => setSchedForm({ ...schedForm, endTime: e.target.value })} required />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Slot (mins)</label>
                  <input type="number" className="form-control" min="10" max="120" value={schedForm.slotDurationMinutes} onChange={(e) => setSchedForm({ ...schedForm, slotDurationMinutes: Number(e.target.value) })} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Max / Slot</label>
                  <input type="number" className="form-control" min="1" max="10" value={schedForm.maxPatientsPerSlot} onChange={(e) => setSchedForm({ ...schedForm, maxPatientsPerSlot: Number(e.target.value) })} />
                </div>
                <div className="col-12 d-grid mt-2">
                  <button className="btn btn-primary fw-semibold">Add Schedule Block</button>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card cn-card p-3">
              <h5 className="fw-bold mb-3">Active Weekly Schedules</h5>
              {schedules.map((s) => (
                <div key={s.id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                  <div>
                    <span className="badge bg-primary me-2">{s.dayOfWeek}</span>
                    <strong>{s.startTime.slice(0, 5)} – {s.endTime.slice(0, 5)}</strong>
                    <span className="small text-muted ms-2">({s.slotDurationMinutes}m slots, cap {s.maxPatientsPerSlot})</span>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteSchedule(s.id)}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="card cn-card p-3">
          <h5 className="fw-bold mb-3">Issued Prescriptions</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Rx #</th>
                  <th>Patient</th>
                  <th>Diagnosis</th>
                  <th>Visit Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td>#{rx.id}</td>
                    <td>{rx.patientName}</td>
                    <td className="small">{rx.diagnosis}</td>
                    <td className="small">{rx.appointmentDate}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => setSelectedRx(rx)}>View</button>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => downloadAuthenticatedFile(`/doctor/prescriptions/${rx.id}/pdf`, `carenest_rx_${rx.id}.pdf`)}
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {clinicalSummary && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.58)' }} tabIndex="-1">
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header text-white" style={{ backgroundColor: '#0b3b60' }}>
                <h5 className="modal-title">
                  Consultation: {clinicalSummary.patientProfile.fullName} (Token #{clinicalSummary.appointment.tokenNumber})
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setClinicalSummary(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded border h-100">
                      <h6 className="fw-bold">Patient Medical Profile</h6>
                      <div className="small"><strong>Blood Group:</strong> {clinicalSummary.patientProfile.bloodGroup || 'N/A'}</div>
                      <div className="small"><strong>Allergies:</strong> <span className="text-danger">{clinicalSummary.patientProfile.allergies || 'None recorded'}</span></div>
                      <div className="small"><strong>Chronic Conditions:</strong> {clinicalSummary.patientProfile.chronicConditions || 'None recorded'}</div>
                      <div className="small mt-1"><strong>Reported Symptoms:</strong> {clinicalSummary.appointment.symptoms || '-'}</div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded border h-100">
                      <h6 className="fw-bold">Uploaded Lab Reports ({clinicalSummary.labReports.length})</h6>
                      {clinicalSummary.labReports.length === 0 ? (
                        <div className="small text-muted">No lab reports uploaded for this patient.</div>
                      ) : (
                        clinicalSummary.labReports.map((r) => (
                          <div key={r.id} className="d-flex justify-content-between align-items-center small border-bottom py-1">
                            <span><strong>{r.testName}</strong> ({r.statusFlag}) — {r.resultSummary}</span>
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0"
                              onClick={() => downloadAuthenticatedFile(`/doctor/lab-reports/${r.id}/download`, r.fileName)}
                            >
                              Download
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {!clinicalSummary.appointment.hasPrescription && (
                  <form onSubmit={handleSubmitPrescription}>
                    <h6 className="fw-bold text-primary">Write Prescription &amp; Care Instructions</h6>
                    <div className="row g-2 mb-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Diagnosis *</label>
                        <input className="form-control" required value={rxForm.diagnosis} onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Clinical Notes</label>
                        <input className="form-control" value={rxForm.clinicalNotes} onChange={(e) => setRxForm({ ...rxForm, clinicalNotes: e.target.value })} />
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label small fw-bold mb-0">Medications *</label>
                      <button type="button" className="btn btn-sm btn-outline-primary" onClick={addMedRow}>+ Add Medicine</button>
                    </div>
                    {rxForm.medications.map((m, idx) => (
                      <div className="row g-2 mb-2 align-items-center" key={idx}>
                        <div className="col-md-3">
                          <input className="form-control form-control-sm" placeholder="Medicine name" required value={m.name} onChange={(e) => updateMedRow(idx, 'name', e.target.value)} />
                        </div>
                        <div className="col-md-2">
                          <input className="form-control form-control-sm" placeholder="Dosage (500mg)" required value={m.dosage} onChange={(e) => updateMedRow(idx, 'dosage', e.target.value)} />
                        </div>
                        <div className="col-md-2">
                          <input className="form-control form-control-sm" placeholder="1+0+1" required value={m.frequency} onChange={(e) => updateMedRow(idx, 'frequency', e.target.value)} />
                        </div>
                        <div className="col-md-2">
                          <input className="form-control form-control-sm" placeholder="7 days" required value={m.duration} onChange={(e) => updateMedRow(idx, 'duration', e.target.value)} />
                        </div>
                        <div className="col-md-2">
                          <input className="form-control form-control-sm" placeholder="After meal" value={m.instruction} onChange={(e) => updateMedRow(idx, 'instruction', e.target.value)} />
                        </div>
                        <div className="col-md-1">
                          {rxForm.medications.length > 1 && (
                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeMedRow(idx)}>×</button>
                          )}
                        </div>
                      </div>
                    ))}

                    <div className="cn-care-box p-3 mt-3">
                      <h6 className="fw-bold mb-2">Care &amp; Lifestyle Guidelines (What Patient Must Follow)</h6>
                      <div className="row g-2">
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Daily Routine / Lifestyle Rules</label>
                          <textarea className="form-control form-control-sm" rows="2" placeholder="Rest, sleep, walking, posture..." value={rxForm.lifestyleGuidelines} onChange={(e) => setRxForm({ ...rxForm, lifestyleGuidelines: e.target.value })} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Dietary Advice (Eat / Avoid)</label>
                          <textarea className="form-control form-control-sm" rows="2" placeholder="Low salt, avoid spicy/fried food..." value={rxForm.dietaryAdvice} onChange={(e) => setRxForm({ ...rxForm, dietaryAdvice: e.target.value })} />
                        </div>
                        <div className="col-md-5">
                          <label className="form-label small fw-semibold">Precautions &amp; Warning Signs</label>
                          <input className="form-control form-control-sm" value={rxForm.precautions} onChange={(e) => setRxForm({ ...rxForm, precautions: e.target.value })} />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">Recommended Lab Tests</label>
                          <input className="form-control form-control-sm" value={rxForm.recommendedTests} onChange={(e) => setRxForm({ ...rxForm, recommendedTests: e.target.value })} />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Follow-Up Date</label>
                          <input type="date" className="form-control form-control-sm" value={rxForm.followUpDate} onChange={(e) => setRxForm({ ...rxForm, followUpDate: e.target.value })} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 text-end">
                      <button type="submit" className="btn btn-primary fw-semibold">
                        <i className="bi bi-send-check me-1"></i>Share Digital Prescription
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <PrescriptionModal prescription={selectedRx} onClose={() => setSelectedRx(null)} pdfBasePath="/doctor/prescriptions" />
    </div>
  );
}
