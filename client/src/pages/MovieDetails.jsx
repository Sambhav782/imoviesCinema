import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, CalendarDays } from 'lucide-react';
import { api } from '../api.js';

export default function MovieDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/movies/' + id)
      .then((response) => setData(response.data))
      .catch(() => setError('Movie not found.'));
  }, [id]);

  if (error) return <main className="page notice">{error}</main>;
  if (!data) return <main className="page">Loading…</main>;

  const { movie, shows } = data;

  return (
    <main className="page">
      <div className="detail">
        <img src={movie.poster} alt={movie.title} />
        <div>
          <span className="eyebrow">MOVIE DETAILS</span>
          <h1>{movie.title}</h1>
          <p>{movie.synopsis}</p>
          <p className="muted">
            {movie.genres?.join(' · ')} · {movie.language} · {movie.durationMins} min · {movie.certificate}
          </p>
        </div>
      </div>
      <h2>Available showtimes</h2>
      <div className="show-grid">
        {shows.map((show) => (
          <article className="panel" key={show._id}>
            <b>{show.theatre?.name}</b>
            <p><MapPin size={14} /> {show.theatre?.city}</p>
            <p><CalendarDays size={14} /> {new Date(show.startsAt).toLocaleString()}</p>
            <b>₹{show.price}</b>
            <Link className="button small" to={'/shows/' + show._id}>Select seats</Link>
          </article>
        ))}
      </div>
      {!shows.length && <p className="empty">No upcoming shows.</p>}
    </main>
  );
}