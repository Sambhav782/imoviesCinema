import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ShowSeats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = () => api.get('/shows/' + id + '/seats')
    .then((response) => setData(response.data))
    .catch(() => setMessage('Could not load seats'));

  // Join this show's Socket.IO room so seat changes from other users appear live.
  useEffect(() => {
    refresh();

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('show:join', id);
    socket.on('seats:updated', refresh);

    return () => {
      socket.emit('show:leave', id);
      socket.disconnect();
    };
  }, [id]);

  // Group the flat seat list by row to render the cinema layout.
  const groups = useMemo(
    () => (data?.seats || []).reduce((rows, seat) => {
      (rows[seat.row] ||= []).push(seat);
      return rows;
    }, {}),
    [data],
  );

  const toggle = (code) => {
    setSelected((current) => current.includes(code)
      ? current.filter((seatCode) => seatCode !== code)
      : current.length < 10 ? [...current, code] : current);
  };

  const book = async () => {
    if (!user) return navigate('/login');

    setBusy(true);
    try {
      await api.post('/bookings/hold', { showId: id, seatCodes: selected });
      await api.post('/bookings', { showId: id, seatCodes: selected });
      navigate('/bookings');
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || 'Booking failed');
      refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <h1>Select your seats</h1>
      <p className="muted">
        {data?.show?.movie?.title} · {data?.show?.theatre?.name}
      </p>

      <div className="screen">SCREEN</div>
      <div className="seat-map">
        {Object.entries(groups).map(([row, seats]) => (
          <div className="seat-row" key={row}>
            <span>{row}</span>
            {seats.map((seat) => (
              <button
                key={seat._id}
                disabled={seat.status === 'booked' || (seat.status === 'held' && !selected.includes(seat.code))}
                className={'seat ' + (selected.includes(seat.code) ? 'selected' : seat.status)}
                onClick={() => toggle(seat.code)}
              >
                {seat.number}
              </button>
            ))}
          </div>
        ))}
      </div>

      <p className="muted center">Available · Selected · Booked / held</p>
      {message && <p className="notice">{message}</p>}

      <div className="checkout">
        <div>
          <b>{selected.length} seats</b>
          <p>₹{selected.length * (data?.show?.price || 0)}</p>
        </div>
        <button className="button" disabled={!selected.length || busy} onClick={book}>
          {busy ? 'Processing…' : 'Confirm booking'}
        </button>
      </div>
    </main>
  );
}