import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Play } from 'lucide-react';
import { api } from '../api.js';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('');
  const [error, setError] = useState('');

  // Fetch the current movie list using the selected genre and search term.
  const load = () => api.get('/movies', { params: { q, genre } })
    .then((response) => setMovies(response.data.movies))
    .catch(() => setError('Could not load movies. Check that the API is running.'));

  useEffect(() => {
    load();
  }, [genre]);

  const hero = movies[0];

  return (
    <main className="page">
      {hero && (
        <section className="hero" style={{
          backgroundImage: 'linear-gradient(90deg,#090b12 4%,#090b12dd 45%,transparent),url(' + hero.poster + ')',
        }}>
          <div>
            <span className="eyebrow">NOW SHOWING</span>
            <h1>{hero.title}</h1>
            <p>{hero.synopsis}</p>
            <p className="muted">
              <Star size={14} /> {hero.rating || 'New'}　•　{hero.durationMins} min　•　{hero.certificate}
            </p>
            <Link className="button" to={'/movies/' + hero._id}>
              <Play size={16} /> Explore showtimes
            </Link>
          </div>
        </section>
      )}
      <div className="section-head">
        <div>
          <span className="eyebrow">THE BIG SCREEN AWAITS</span>
          <h2>Now showing</h2>
        </div>
        <div className="filters">
          <label>
            <Search size={16} />
            <input placeholder="Search movies" value={q}
              onChange={(event) => setQ(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && load()} />
          </label>
          <select value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">All genres</option>
            {['Action', 'Adventure', 'Drama', 'Romance', 'Sci-Fi', 'Comedy', 'Thriller'].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <button className="button small" onClick={load}>Search</button>
        </div>
      </div>
      {error && <p className="notice">{error}</p>}
      <div className="movie-grid">
        {movies.map((movie) => (
          <Link className="movie-card" to={'/movies/' + movie._id} key={movie._id}>
            <div className="poster">
              <img src={movie.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700'} alt={movie.title} />
              <span><Star size={13} /> {movie.rating || '—'}</span>
            </div>
            <h3>{movie.title}</h3>
            <p>{movie.genres?.join(' · ')} · {movie.durationMins} min</p>
          </Link>
        ))}
      </div>
      {!movies.length && !error && <p className="empty">No movies found.</p>}
    </main>
  );
}