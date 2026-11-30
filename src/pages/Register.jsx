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
    <AuthCard
      title="Criar conta"
      subtitle="14 dias grátis para testar tudo."
      footer={<>Já tem conta? <Link to="/login">Entrar</Link></>}
    >
      <form onSubmit={submit}>
        <label className="field"><span>Nome do negócio</span>
          <input value={form.businessName} onChange={set('businessName')} required maxLength={120} placeholder="Ex.: Barbearia do Carlos" />
        </label>
        <label className="field"><span>Seu nome</span>
          <input value={form.name} onChange={set('name')} required maxLength={120} autoComplete="name" />
        </label>
        <label className="field"><span>E-mail</span>
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </label>
        <label className="field"><span>Senha</span>
          <input type="password" value={form.password} onChange={set('password')} required minLength={10} maxLength={72} autoComplete="new-password" />
          <small>Mínimo de 10 caracteres.</small>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-block" disabled={busy}>{busy ? 'Criando…' : 'Criar conta'}</button>
      </form>
    </AuthCard>
  );
}
