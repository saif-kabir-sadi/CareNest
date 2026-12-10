import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';

export default function HospitalDetailPage() {
  const { hospitalId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [hospital, setHospital] = useState(null);
  const [specializations, setSpecializations] = useState([]);
  const [selectedSpec, setSelectedSpec] = useState('');
  const [search, setSearch] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [schedulesMap, setSchedulesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking modal state
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [bookingFeedback, setBookingFeedback] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    api.get(`/public/hospitals/${hospitalId}`).then((res) => setHospital(res.data)).catch(() => {});
    api.get(`/public/hospitals/${hospitalId}/specializations`).then((res) => setSpecializations(res.data || [])).catch(() => {});
  }, [hospitalId]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api.get(`/public/hospitals/${hospitalId}/doctors`, {
      params: { specialization: selectedSpec || undefined, search: debouncedSearch || undefined, size: 24 },
      signal: controller.signal,
    })
      .then(async (res) => {
        const docs = res.data.content || [];
        setDoctors(docs);
        const entries = await Promise.all(
          docs.map((d) =>
            api.get(`/public/doctors/${d.id}/schedules`)
              .then((s) => [d.id, s.data || []])
              .catch(() => [d.id, []])
          )
        );
        setSchedulesMap(Object.fromEntries(entries));
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') {
          setError(extractErrorMessage(err, 'Failed to load doctors'));
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [hospitalId, selectedSpec, debouncedSearch]);

  useEffect(() => {
    if (!bookingDoctor || !bookingDate) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    api.get(`/public/doctors/${bookingDoctor.id}/available-slots`, { params: { date: bookingDate } })
      .then((res) => setAvailableSlots(res.data || []))
      .catch(() => setAvailableSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [bookingDoctor, bookingDate]);

  const openBooking = (doctor) => {
    setBookingDoctor(doctor);
    setBookingFeedback({ type: '', text: '' });
    setSymptoms('');
    setSelectedSlot('');
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user.role !== 'PATIENT') {
      setBookingFeedback({ type: 'danger', text: 'Only Patient accounts can book appointments.' });
      return;
    }
    if (!selectedSlot) {
      setBookingFeedback({ type: 'warning', text: 'Please select an available time slot.' });
      return;
    }

    setSubmitting(true);
    setBookingFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/patient/appointments', {
        doctorId: bookingDoctor.id,
        appointmentDate: bookingDate,
        startTime: selectedSlot,
        symptoms,
      });
      setBookingFeedback({
        type: 'success',
        text: `Booked! Your serial Token #${res.data.tokenNumber} is ${res.data.status}. View it in your Patient Portal.`,
      });
      const slotsRes = await api.get(`/public/doctors/${bookingDoctor.id}/available-slots`, {
        params: { date: bookingDate },
      });
      setAvailableSlots(slotsRes.data || []);
      setSelectedSlot('');
    } catch (err) {
      setBookingFeedback({ type: 'danger', text: extractErrorMessage(err, 'Booking failed') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-3">
        <Link to="/" className="text-decoration-none small">
          <i className="bi bi-arrow-left me-1"></i>Back to All Hospitals
        </Link>
      </div>

      {hospital && (
        <div className="card cn-card p-4 mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
            <div>
              <span className="badge cn-badge-soft-teal mb-2">{hospital.city} • {hospital.code}</span>
              <h2 className="fw-bold mb-1">{hospital.name}</h2>
              <p className="text-muted mb-1">
                <i className="bi bi-geo-alt me-1"></i>{hospital.address} | <i className="bi bi-telephone ms-2 me-1"></i>{hospital.phone}
              </p>
              {hospital.description && <p className="small mb-0">{hospital.description}</p>}
            </div>
            {hospital.emergencyAvailable && (
              <span className="badge bg-danger px-3 py-2">24/7 Emergency Open</span>
            )}
          </div>
        </div>
      )}

      <div className="card cn-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Search doctor by name or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-6 d-flex flex-wrap gap-2">
            <button
              className={`btn btn-sm ${selectedSpec === '' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setSelectedSpec('')}
            >
              All Specialties
            </button>
            {specializations.map((sp) => (
              <button
                key={sp}
                className={`btn btn-sm ${selectedSpec === sp ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setSelectedSpec(sp)}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : doctors.length === 0 ? (
        <div className="card cn-card p-4 text-center text-muted">No doctors found for this hospital.</div>
      ) : (
        <div className="row g-3">
          {doctors.map((doc) => {
            const schedules = schedulesMap[doc.id] || [];
            return (
              <div className="col-lg-6" key={doc.id}>
                <div className="card cn-card h-100 p-3 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <span className="badge bg-info text-dark mb-1">{doc.specialization}</span>
                        <h5 className="fw-bold mb-0">{doc.fullName}</h5>
                        <div className="small text-muted">{doc.qualification} • {doc.experienceYears} yrs exp</div>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold text-primary">৳{doc.consultationFee}</div>
                        {doc.chamberRoom && <div className="small text-muted">{doc.chamberRoom}</div>}
                      </div>
                    </div>

                    {doc.bio && <p className="small mt-2 mb-2 text-muted">{doc.bio}</p>}

                    <div className="mt-2">
                      <div className="small fw-semibold mb-1">Weekly Chamber Schedule:</div>
                      {schedules.length === 0 ? (
                        <span className="small text-muted">No active schedule posted yet</span>
                      ) : (
                        <div className="d-flex flex-wrap gap-1">
                          {schedules.map((s) => (
                            <span key={s.id} className="badge bg-light text-dark border">
                              {s.dayOfWeek.slice(0, 3)} {s.startTime.slice(0, 5)}–{s.endTime.slice(0, 5)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-top d-flex justify-content-end">
                    <button
                      className="btn btn-primary btn-sm fw-semibold"
                      onClick={() => openBooking(doc)}
                      disabled={schedules.length === 0}
                    >
                      <i className="bi bi-calendar-check me-1"></i>Book Appointment Online
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {bookingDoctor && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }} tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header text-white" style={{ backgroundColor: '#0b3b60' }}>
                <h5 className="modal-title">Book Appointment — {bookingDoctor.fullName}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setBookingDoctor(null)}></button>
              </div>
              <form onSubmit={handleBookAppointment}>
                <div className="modal-body">
                  {bookingFeedback.text && (
                    <div className={`alert alert-${bookingFeedback.type}`}>{bookingFeedback.text}</div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Select Date</label>
                    <input
                      type="date"
                      className="form-control"
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Available Time Slots</label>
                    {slotsLoading ? (
                      <div className="small text-muted">Checking open slots...</div>
                    ) : availableSlots.length === 0 ? (
                      <div className="alert alert-light border small mb-0">
                        Doctor is not scheduled on this day. Try one of their scheduled days above.
                      </div>
                    ) : (
                      <div className="d-flex flex-wrap gap-2">
                        {availableSlots.map((slot) => {
                          const remaining = slot.capacity - slot.bookedCount;
                          const isSelected = selectedSlot === slot.startTime;
                          return (
                            <button
                              type="button"
                              key={slot.startTime}
                              disabled={!slot.available}
                              onClick={() => setSelectedSlot(slot.startTime)}
                              className={`btn btn-sm cn-slot-btn ${
                                isSelected
                                  ? 'btn-primary'
                                  : slot.available
                                  ? 'btn-outline-primary'
                                  : 'btn-outline-secondary'
                              }`}
                            >
                              {slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)} ({remaining} left)
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Symptoms / Reason for Visit</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Briefly describe your symptoms or reason for consultation..."
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setBookingDoctor(null)}>
                    Close
                  </button>
                  <button type="submit" className="btn btn-primary fw-semibold" disabled={submitting}>
                    {submitting ? 'Booking...' : isAuthenticated ? 'Confirm Booking' : 'Login to Book'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
