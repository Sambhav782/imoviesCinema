import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Bookings() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/bookings/mine')
    .then((response) => setItems(response.data.bookings))
    .catch(() => setError('Could not load bookings'));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.post('/bookings/' + id + '/cancel');
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <main className="page">
      <span className="eyebrow">YOUR CINEMA JOURNEY</span>
      <h1>My bookings</h1>
      {error && <p className="notice">{error}</p>}
      <div className="booking-list">
        {items.map((booking) => (
          <article className="panel booking" key={booking._id}>
            <div>
              <h3>{booking.show?.movie?.title || 'Movie'}</h3>
              <p>{booking.show?.theatre?.name} · {booking.show?.theatre?.city}</p>
              <p>{booking.show?.startsAt ? new Date(booking.show.startsAt).toLocaleString() : ''}</p>
              <small>{booking.reference} · Seats: {booking.seatCodes.join(', ')}</small>
            </div>
            <div>
              <b>₹{booking.amount}</b>
              <p className="muted">{booking.status}</p>
              {booking.status === 'confirmed' && (
                <button className="text-button" onClick={() => cancel(booking._id)}>
                  Cancel booking
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!items.length && !error && <p className="empty">Your bookings will appear here.</p>}
    </main>
  );
}