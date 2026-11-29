import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import AuthCard from '../components/AuthCard.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/api/auth/forgot-password', { method: 'POST', body: { email }, auth: false });
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthCard title="Recuperar senha">
      {sent ? (
        <p>Se esse e-mail tiver cadastro, enviamos um link para criar uma nova senha. Confira também o spam.</p>
      ) : (
        <form onSubmit={submit}>
          <label>E-mail da sua conta<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn">Enviar link</button>
        </form>
      )}
      <p className="muted small"><Link to="/login">Voltar para o login</Link></p>
    </AuthCard>
  );
}
