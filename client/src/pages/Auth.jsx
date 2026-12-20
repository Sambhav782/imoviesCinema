import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Auth({ register = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await login(register ? '/auth/register' : '/auth/login', form);
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME TO IMOVIES</span>
        <h1>{register ? 'Create account' : 'Welcome back'}</h1>
        {register && (
          <label>
            Name
            <input required minLength="2" value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
        )}
        <label>
          Email
          <input type="email" required value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>
        <label>
          Password
          <input type="password" minLength="8" required value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </label>
        {error && <p className="notice">{error}</p>}
        <button className="button full" disabled={busy}>
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
        </button>
        <p>
          {register ? 'Already registered?' : 'New to iMovies?'}{' '}
          <Link to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </form>
    </main>
  );
}