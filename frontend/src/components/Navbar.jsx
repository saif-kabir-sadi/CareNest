import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    api.get('/notifications/unread-count')
      .then((res) => {
        if (active) setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark cn-navbar shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <i className="bi bi-hospital-fill"></i>
          <span>CareNest</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#cnNav"
          aria-controls="cnNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="cnNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/">Hospitals &amp; Doctors</Link>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <Link className="nav-link fw-semibold" to={getDashboardPathForRole(user.role)}>
                  <i className="bi bi-speedometer2 me-1"></i>
                  My Portal
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPathForRole(user.role)}
                  className="btn btn-sm btn-outline-light position-relative"
                  title="Notifications"
                >
                  <i className="bi bi-bell"></i>
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <span className="text-white-50 small d-none d-md-inline">
                  {user.fullName} <span className="badge bg-light text-dark ms-1">{user.role}</span>
                </span>
                <button className="btn btn-sm btn-warning fw-semibold" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-sm btn-outline-light" to="/login">Login</Link>
                <Link className="btn btn-sm btn-light text-dark fw-semibold" to="/register">
                  Patient Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
