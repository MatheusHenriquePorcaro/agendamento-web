import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const DAYS = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [7, 'Dom']];
const ZONES = [
  ['America/Sao_Paulo', 'Brasília (SP, RJ, MG…)'],
  ['America/Manaus', 'Manaus (AM)'],
  ['America/Cuiaba', 'Cuiabá (MT/MS)'],
  ['America/Fortaleza', 'Fortaleza/Recife/Salvador'],
  ['America/Rio_Branco', 'Rio Branco (AC)'],
];
const STATUS = { TRIAL: 'Teste grátis', ACTIVE: 'Ativa', PAST_DUE: 'Pagamento pendente', CANCELED: 'Cancelada' };

export default function Settings() {
  const { me, refresh } = useAuth();
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { api('/api/settings').then(setS).catch((e) => setError(e.message)); }, []);

  const toggleDay = (d) =>
    setS({ ...s, workingDays: s.workingDays.includes(d) ? s.workingDays.filter((x) => x !== d) : [...s.workingDays, d] });

  async function save(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      setS(await api('/api/settings', { method: 'PUT', body: s }));
      setMsg('Configurações salvas.');
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function subscribe() {
    setError('');
    try {
      const { url } = await api('/api/billing/checkout', { method: 'POST' });
      window.location.href = url;
    } catch (err) {
      setError(err.message);
    }
  }

  if (!s) return <p className="muted">{error || 'Carregando…'}</p>;

  return (
    <>
      <h2>Configurações e plano</h2>
      <form className="card" onSubmit={save}>
        <h3>Expediente</h3>
        <div className="row">
          <label className="grow">Abre às<input type="time" value={s.openingTime.slice(0, 5)} onChange={(e) => setS({ ...s, openingTime: e.target.value })} required /></label>
          <label className="grow">Fecha às<input type="time" value={s.closingTime.slice(0, 5)} onChange={(e) => setS({ ...s, closingTime: e.target.value })} required /></label>
        </div>
        <p className="small muted">Dias de funcionamento</p>
        <div className="row days">
          {DAYS.map(([n, label]) => (
            <label key={n} className="check">
              <input type="checkbox" checked={s.workingDays.includes(n)} onChange={() => toggleDay(n)} /> {label}
            </label>
          ))}
        </div>
        <label>Fuso horário
          <select value={s.timezone} onChange={(e) => setS({ ...s, timezone: e.target.value })}>
            {ZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
        <button className="btn">Salvar</button>
      </form>

      <div className="card">
        <h3>Plano</h3>
        <p>Situação: <b>{STATUS[me.subscriptionStatus]}</b>
          {me.subscriptionStatus === 'TRIAL' && ` · teste até ${new Date(me.trialEndsAt).toLocaleDateString('pt-BR')}`}
        </p>
        {me.subscriptionStatus !== 'ACTIVE' && (
          <button className="btn" onClick={subscribe}>Assinar agora</button>
        )}
        <p className="muted small">O pagamento é feito na página segura do Stripe. Seus dados de cartão não passam por nós.</p>
      </div>
    </>
  );
}
