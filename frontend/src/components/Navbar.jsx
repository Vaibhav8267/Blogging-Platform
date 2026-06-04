import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">Inkwell</Link>
        <div className="navbar-links">
          <Link to="/" className={isActive('/')}>Discover</Link>
          {user ? (
            <>
              <Link to="/dashboard" className={isActive('/dashboard')}>My Posts</Link>
              <Link to="/editor" className="btn btn-primary btn-sm" style={{ marginLeft: '0.5rem' }}>
                ✦ Write
              </Link>
              <button onClick={handleLogout} className="nav-link" style={{ marginLeft: '0.25rem' }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={isActive('/login')}>Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: '0.5rem' }}>
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
