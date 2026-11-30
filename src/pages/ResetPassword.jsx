import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import AuthCard from '../components/AuthCard.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/api/auth/reset-password', { method: 'POST', body: { token, password }, auth: false });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthCard title="Nova senha">
      {done ? (
        <p>Senha alterada. <Link to="/login">Entrar agora</Link></p>
      ) : !token ? (
        <p className="error">Link inválido. Peça um novo em "Esqueci minha senha".</p>
      ) : (
        <form onSubmit={submit}>
          <label className="field"><span>Nova senha</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={10} maxLength={72} autoComplete="new-password" />
            <small>Mínimo de 10 caracteres.</small>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-block">Salvar nova senha</button>
        </form>
      )}
    </AuthCard>
  );
}
