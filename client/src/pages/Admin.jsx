import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [movies, setMovies] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    title: '',
    synopsis: '',
    durationMins: 120,
    language: 'Hindi',
    genres: 'Drama',
    poster: '',
  });

  // Load dashboard totals and the current movie catalogue together.
  const load = () => Promise.all([
    api.get('/admin/stats'),
    api.get('/movies?limit=30'),
  ])
    .then(([statsResponse, moviesResponse]) => {
      setStats(statsResponse.data);
      setMovies(moviesResponse.data.movies);
    })
    .catch(() => setMsg('Unable to load admin data'));

  useEffect(() => {
    load();
  }, []);

  const add = async (event) => {
    event.preventDefault();

    try {
      await api.post('/admin/movies', {
        ...form,
        durationMins: Number(form.durationMins),
        genres: form.genres.split(',').map((genre) => genre.trim()),
      });
      setMsg('Movie added');
      load();
    } catch (requestError) {
      setMsg(requestError.response?.data?.message || 'Could not add movie');
    }
  };

  const fields = [
    ['title', 'Title'],
    ['synopsis', 'Synopsis'],
    ['poster', 'Poster URL'],
    ['genres', 'Genres (comma separated)'],
    ['durationMins', 'Duration minutes'],
    ['language', 'Language'],
  ];

  return (
    <main className="page">
      <span className="eyebrow">CONTROL ROOM</span>
      <h1>Admin dashboard</h1>
      {msg && <p className="notice">{msg}</p>}

      {stats && (
        <div className="stats">
          {[
            ['Movies', stats.movies],
            ['Shows', stats.shows],
            ['Bookings', stats.bookings],
            ['Customers', stats.users],
            ['Revenue', '₹' + stats.revenue],
          ].map(([label, value]) => (
            <div className="panel" key={label}>
              <small>{label}</small>
              <h2>{value}</h2>
            </div>
          ))}
        </div>
      )}

      <div className="admin-grid">
        <form className="panel" onSubmit={add}>
          <h2>Add movie</h2>
          {fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                required
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </label>
          ))}
          <button className="button">Add movie</button>
        </form>

        <section className="panel">
          <h2>Movie catalogue</h2>
          {movies.map((movie) => (
            <p className="catalogue" key={movie._id}>
              {movie.title}
              <span>{movie.active ? 'Active' : 'Archived'}</span>
            </p>
          ))}
        </section>
      </div>
    </main>
  );
}