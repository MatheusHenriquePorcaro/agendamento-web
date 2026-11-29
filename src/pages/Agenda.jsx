import { useCallback, useEffect, useState } from 'react';
import { addDaysISO, api, dayIn, timeIn, todayISO } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Agenda() {
  const { me } = useAuth();
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(addDaysISO(todayISO(), 7));
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [pros, setPros] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const publicLink = `${window.location.origin}/b/${me.slug}`;

  const load = useCallback(async () => {
    try {
      setError('');
      const [a, s, p] = await Promise.all([
        api(`/api/appointments?from=${from}&to=${to}`),
        api('/api/services'),
        api('/api/professionals'),
      ]);
      setItems(a);
      setServices(s);
      setPros(p);
    } catch (err) {
      setError(err.message);
    }
  }, [from, to]);

  useEffect(() => { load(); }, [load]);

  async function cancel(id) {
    if (!window.confirm('Cancelar este agendamento? O cliente será avisado por e-mail.')) return;
    try {
      await api(`/api/appointments/${id}/cancel`, { method: 'PATCH' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(publicLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const nameOf = (list, id) => list.find((x) => x.id === id)?.name || '—';
  const groups = {};
  items.forEach((a) => {
    const key = dayIn(a.startsAt, me.timezone);
    (groups[key] = groups[key] || []).push(a);
  });

  return (
    <>
      <h2>Agenda</h2>
      <div className="card">
        <p className="muted small">Link para seus clientes agendarem (coloque no Instagram e WhatsApp):</p>
        <div className="row">
          <input readOnly value={publicLink} onFocus={(e) => e.target.select()} />
          <button className="btn small-btn" onClick={copy}>{copied ? 'Copiado!' : 'Copiar'}</button>
        </div>
      </div>

      <div className="row filters">
        <label>De<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Até<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {error && <p className="error">{error}</p>}
      {items.length === 0 && !error && <p className="muted">Nenhum agendamento neste período.</p>}

      {Object.entries(groups).map(([day, list]) => (
        <div className="card" key={day}>
          <h3 className="cap">{day}</h3>
          {list.map((a) => (
            <div className={`appt ${a.status !== 'SCHEDULED' ? 'off' : ''}`} key={a.id}>
              <div className="time">{timeIn(a.startsAt, me.timezone)}</div>
              <div className="grow">
                <b>{a.customerName}</b> · {nameOf(services, a.serviceId)} · {nameOf(pros, a.professionalId)}
                <div className="muted small">{a.customerEmail}{a.customerPhone ? ` · ${a.customerPhone}` : ''}</div>
              </div>
              {a.status === 'SCHEDULED' ? (
                <button className="btn danger small-btn" onClick={() => cancel(a.id)}>Cancelar</button>
              ) : (
                <span className="badge">{a.status === 'CANCELLED' ? 'Cancelado' : 'Concluído'}</span>
              )}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
