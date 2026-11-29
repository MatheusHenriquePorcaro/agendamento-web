import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import AuthCard from '../components/AuthCard.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ businessName: '', name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Criar conta (14 dias grátis)">
      <form onSubmit={submit}>
        <label>Nome do seu negócio<input value={form.businessName} onChange={set('businessName')} required maxLength={120} /></label>
        <label>Seu nome<input value={form.name} onChange={set('name')} required maxLength={120} /></label>
        <label>E-mail<input type="email" value={form.email} onChange={set('email')} required /></label>
        <label>Senha (mínimo 10 caracteres)<input type="password" value={form.password} onChange={set('password')} required minLength={10} maxLength={72} /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Criando…' : 'Criar conta'}</button>
      </form>
      <p className="muted small">Já tem conta? <Link to="/login">Entrar</Link></p>
    </AuthCard>
  );
}
