import { Link, NavLink } from 'react-router-dom';
import { Film, Ticket, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <span className="brand-icon"><Film /></span>
        iMovies<span className="gold">.</span>
      </Link>

      <nav>
        <NavLink to="/">Discover</NavLink>
        {user && <NavLink to="/bookings"><Ticket size={15} /> My bookings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin"><Shield size={15} /> Admin</NavLink>}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span>{user.name}</span>
            <button className="ghost" onClick={logout} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </>
        ) : (
          <Link className="button small" to="/login">Sign in</Link>
        )}
      </div>
    </header>
  );
}