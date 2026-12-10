import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';

export default function HomePage() {
  const [hospitals, setHospitals] = useState([]);
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api.get('/public/hospitals', {
      params: { city: city || undefined, search: debouncedSearch || undefined, page, size: 9 },
      signal: controller.signal,
    })
      .then((res) => {
        setHospitals(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
      })
      .catch((err) => {
        if (err.name !== 'CanceledError') {
          setError(extractErrorMessage(err, 'Failed to load hospitals'));
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [city, debouncedSearch, page]);

  return (
    <div className="container py-4">
      <div className="cn-hero p-4 p-md-5 mb-4 shadow-sm">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <span className="badge bg-light text-dark mb-2">Multi-Hospital Digital Healthcare</span>
            <h1 className="fw-bold display-6 mb-2">Find Hospitals, Check Doctor Schedules &amp; Book Online</h1>
            <p className="mb-0 text-white-75">
              Compare verified hospitals, view real-time chamber timings, book your serial token,
              and receive digital prescriptions &amp; lab reports right on your dashboard.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            <Link to="/register" className="btn btn-light fw-semibold me-2">
              Patient Sign Up
            </Link>
            <Link to="/login" className="btn btn-outline-light fw-semibold">
              Staff / Patient Login
            </Link>
          </div>
        </div>
      </div>

      <div className="card cn-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white"><i className="bi bi-search"></i></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search hospital name or address..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={city}
              onChange={(e) => { setCity(e.target.value); setPage(0); }}
            >
              <option value="">All Cities</option>
              <option value="Dhaka">Dhaka</option>
              <option value="Chattogram">Chattogram</option>
              <option value="Sylhet">Sylhet</option>
              <option value="Rajshahi">Rajshahi</option>
            </select>
          </div>
          <div className="col-md-2 d-grid">
            <button
              className="btn btn-outline-secondary"
              onClick={() => { setCity(''); setSearch(''); setPage(0); }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted mt-2">Loading hospitals...</p>
        </div>
      ) : hospitals.length === 0 ? (
        <div className="card cn-card p-5 text-center text-muted">
          <i className="bi bi-building fs-1 mb-2"></i>
          <p className="mb-0">No active hospitals matched your search.</p>
        </div>
      ) : (
        <div className="row g-3">
          {hospitals.map((h) => (
            <div className="col-md-6 col-lg-4" key={h.id}>
              <div className="card cn-card cn-card-hover h-100 p-3 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="badge cn-badge-soft-teal">{h.city}</span>
                    {h.emergencyAvailable && (
                      <span className="badge bg-danger-subtle text-danger">24/7 Emergency</span>
                    )}
                  </div>
                  <h5 className="fw-bold mb-1">{h.name}</h5>
                  <p className="small text-muted mb-2">
                    <i className="bi bi-geo-alt me-1"></i>{h.address}
                  </p>
                  {h.description && <p className="small mb-2">{h.description}</p>}
                  <p className="small text-muted mb-0">
                    <i className="bi bi-telephone me-1"></i>{h.phone}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-top d-grid">
                  <Link to={`/hospitals/${h.id}`} className="btn btn-primary btn-sm fw-semibold">
                    View Doctors &amp; Schedules <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <button
            className="btn btn-sm btn-outline-primary"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span className="align-self-center small text-muted">
            Page {page + 1} of {totalPages}
          </span>
          <button
            className="btn btn-sm btn-outline-primary"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
