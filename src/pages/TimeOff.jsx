import { useEffect, useState } from 'react';
import { api, todayISO } from '../api.js';

const fmt = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR');

export default function TimeOff() {
  const [list, setList] = useState([]);
  const [pros, setPros] = useState([]);
  const [form, setForm] = useState({ professionalId: '', dateFrom: todayISO(), dateTo: todayISO(), reason: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () =>
    Promise.all([api('/api/time-off'), api('/api/professionals')])
      .then(([t, p]) => { setList(t); setPros(p); })
      .catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/api/time-off', {
        method: 'POST',
        body: { ...form, professionalId: form.professionalId || null },
      });
      setForm({ ...form, reason: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    try {
      await api(`/api/time-off/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const who = (id) => (id ? pros.find((p) => p.id === id)?.name || '—' : 'Todo o estabelecimento');

  return (
    <>
      <h2>Folgas e feriados</h2>
      <p className="muted">Nesses dias não aparecem horários para o cliente. Agendamentos já marcados não são cancelados automaticamente.</p>
      <form className="card" onSubmit={add}>
        <label>Quem folga?
          <select value={form.professionalId} onChange={set('professionalId')}>
            <option value="">Todo o estabelecimento (feriado)</option>
            {pros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <div className="row">
          <label className="grow">De<input type="date" value={form.dateFrom} onChange={set('dateFrom')} required /></label>
          <label className="grow">Até<input type="date" value={form.dateTo} min={form.dateFrom} onChange={set('dateTo')} required /></label>
        </div>
        <label>Motivo (opcional)<input value={form.reason} onChange={set('reason')} maxLength={160} placeholder="Natal, férias…" /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Adicionar folga</button>
      </form>
      {list.length === 0 && <p className="muted">Nenhuma folga cadastrada.</p>}
      {list.map((t) => (
        <div className="card row" key={t.id}>
          <div className="grow">
            <b>{fmt(t.dateFrom)}{t.dateTo !== t.dateFrom && ` a ${fmt(t.dateTo)}`}</b> · {who(t.professionalId)}
            {t.reason && <div className="muted small">{t.reason}</div>}
          </div>
          <button className="btn danger small-btn" onClick={() => remove(t.id)}>Remover</button>
        </div>
      ))}
    </>
  );
}
