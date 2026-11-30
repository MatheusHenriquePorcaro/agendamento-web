import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const DAYS = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [7, 'Dom']];
const ZONES = [
  ['America/Sao_Paulo', 'Brasília (SP, RJ, MG, sul e sudeste)'],
  ['America/Fortaleza', 'Fortaleza, Recife e Salvador'],
  ['America/Manaus', 'Manaus (AM)'],
  ['America/Cuiaba', 'Cuiabá (MT e MS)'],
  ['America/Rio_Branco', 'Rio Branco (AC)'],
];
const STATUS = {
  TRIAL: ['Teste grátis', 'badge-warn'],
  ACTIVE: ['Ativa', 'badge-ok'],
  PAST_DUE: ['Pagamento pendente', 'badge-off'],
  CANCELED: ['Cancelada', 'badge-off'],
};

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
      setMsg('Alterações salvas.');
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
  const [statusLabel, statusClass] = STATUS[me.subscriptionStatus] || ['—', ''];

  return (
    <>
      <div className="page-head"><h1>Ajustes</h1></div>

      <div className="split split-even">
        <form className="panel" onSubmit={save}>
          <h2>Horário de funcionamento</h2>
          <div className="two">
            <label className="field"><span>Abre às</span>
              <input type="time" value={s.openingTime.slice(0, 5)} onChange={(e) => setS({ ...s, openingTime: e.target.value })} required />
            </label>
            <label className="field"><span>Fecha às</span>
              <input type="time" value={s.closingTime.slice(0, 5)} onChange={(e) => setS({ ...s, closingTime: e.target.value })} required />
            </label>
          </div>
          <div className="field">
            <span>Dias em que atende</span>
            <div className="chips">
              {DAYS.map(([n, label]) => (
                <button type="button" key={n} className="chip" aria-pressed={s.workingDays.includes(n)} onClick={() => toggleDay(n)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <label className="field"><span>Fuso horário</span>
            <select value={s.timezone} onChange={(e) => setS({ ...s, timezone: e.target.value })}>
              {ZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {msg && <p className="ok" role="status">{msg}</p>}
          <button className="btn">Salvar alterações</button>
        </form>

        <div className="panel">
          <h2>Plano</h2>
          <p className="plan-line">
            Situação <span className={`badge ${statusClass}`}>{statusLabel}</span>
          </p>
          {me.subscriptionStatus === 'TRIAL' && (
            <p className="muted">Teste grátis até {new Date(me.trialEndsAt).toLocaleDateString('pt-BR')}.</p>
          )}
          {me.subscriptionStatus !== 'ACTIVE' && (
            <button className="btn plan-btn" onClick={subscribe}>Assinar agora</button>
          )}
          <p className="muted small plan-note">
            O pagamento acontece na página segura do Stripe. Os dados do seu cartão não passam por nós.
          </p>
        </div>
      </div>
    </>
  );
}
