import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import ShowSeats from './pages/ShowSeats.jsx';
import Auth from './pages/Auth.jsx';
import Bookings from './pages/Bookings.jsx';
import Admin from './pages/Admin.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Redirect unauthenticated visitors and customers away from protected routes.
function Guard({ children, admin = false }) {
  const { user, loading } = useAuth();

  if (loading) return <main className="page">Loading…</main>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;

  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies/:id" element={<MovieDetails />} />
        <Route path="/shows/:id" element={<Guard><ShowSeats /></Guard>} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth register />} />
        <Route path="/bookings" element={<Guard><Bookings /></Guard>} />
        <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="footer">
        iMovies. <span>Your seat. Your story. Your cinema.</span>
      </footer>
    </>
  );
}