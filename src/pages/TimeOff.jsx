import { useEffect, useState } from 'react';
import { api, todayISO } from '../api.js';

const parts = (iso) => {
  const d = new Date(iso + 'T12:00:00');
  return { day: d.getDate(), month: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') };
};
const full = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR');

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
      await api('/api/time-off', { method: 'POST', body: { ...form, professionalId: form.professionalId || null } });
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
      <div className="page-head">
        <div>
          <h1>Folgas e feriados</h1>
          <p className="muted">Nesses dias o cliente não vê horários. Agendamentos já marcados não são cancelados sozinhos.</p>
        </div>
      </div>

      <div className="split">
        <div>
          {list.length === 0 ? (
            <div className="empty">
              <h3>Nenhuma folga cadastrada</h3>
              <p className="muted">Cadastre feriados e férias para ninguém marcar nesses dias.</p>
            </div>
          ) : (
            <div className="rows">
              {list.map((t) => {
                const a = parts(t.dateFrom);
                return (
                  <div className="row-item" key={t.id}>
                    <div className="date-block" aria-hidden="true">
                      <span className="date-day num">{a.day}</span>
                      <span className="date-month">{a.month}</span>
                    </div>
                    <div className="grow">
                      <b>{t.dateTo !== t.dateFrom ? `${full(t.dateFrom)} a ${full(t.dateTo)}` : full(t.dateFrom)}</b>
                      <div className="muted small">{who(t.professionalId)}{t.reason ? `. ${t.reason}` : ''}</div>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(t.id)}>Remover</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <form className="panel aside-sticky" onSubmit={add}>
          <h2>Nova folga</h2>
          <label className="field"><span>Quem folga</span>
            <select value={form.professionalId} onChange={set('professionalId')}>
              <option value="">Todo o estabelecimento (feriado)</option>
              {pros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <div className="two">
            <label className="field"><span>De</span>
              <input type="date" value={form.dateFrom} onChange={set('dateFrom')} required />
            </label>
            <label className="field"><span>Até</span>
              <input type="date" value={form.dateTo} min={form.dateFrom} onChange={set('dateTo')} required />
            </label>
          </div>
          <label className="field"><span>Motivo</span>
            <input value={form.reason} onChange={set('reason')} maxLength={160} placeholder="Opcional. Ex.: Natal" />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn">Adicionar folga</button>
        </form>
      </div>
    </>
  );
}
