import { useCallback, useEffect, useMemo, useState } from 'react';
import { addDaysISO, api, timeIn, todayISO } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';

const PRESETS = [['today', 'Hoje'], ['week', '7 dias'], ['month', '30 dias'], ['custom', 'Outro período']];

export default function Agenda() {
  const { me } = useAuth();
  const [preset, setPreset] = useState('week');
  const [custom, setCustom] = useState({ from: todayISO(), to: addDaysISO(todayISO(), 14) });
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [pros, setPros] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const publicLink = `${window.location.origin}/b/${me.slug}`;

  const range = useMemo(() => {
    const t = todayISO();
    if (preset === 'today') return { from: t, to: t };
    if (preset === 'week') return { from: t, to: addDaysISO(t, 6) };
    if (preset === 'month') return { from: t, to: addDaysISO(t, 29) };
    return custom;
  }, [preset, custom]);

  const load = useCallback(async () => {
    try {
      setError('');
      const [a, s, p] = await Promise.all([
        api(`/api/appointments?from=${range.from}&to=${range.to}`),
        api('/api/services'),
        api('/api/professionals'),
      ]);
      setItems(a);
      setServices(s);
      setPros(p);
    } catch (err) {
      setError(err.message);
    }
  }, [range]);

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
  const tz = me.timezone;
  const keyOf = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: tz });
  const todayKey = new Date().toLocaleDateString('en-CA', { timeZone: tz });
  const tomorrowKey = addDaysISO(todayKey, 1);
  const labelOf = (key, iso) =>
    key === todayKey ? 'Hoje'
    : key === tomorrowKey ? 'Amanhã'
    : new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz });

  const groups = [];
  items.forEach((a) => {
    const key = keyOf(a.startsAt);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.list.push(a);
    else groups.push({ key, label: labelOf(key, a.startsAt), list: [a] });
  });

  const active = items.filter((a) => a.status === 'SCHEDULED');
  const next = active.find((a) => new Date(a.startsAt) > new Date());
  const where = preset === 'today' ? 'hoje' : 'neste período';

  return (
    <>
      <div className="page-head">
        <h1>Agenda</h1>
        <div className="seg" role="group" aria-label="Período">
          {PRESETS.map(([id, label]) => (
            <button key={id} aria-pressed={preset === id} onClick={() => setPreset(id)}>{label}</button>
          ))}
        </div>
      </div>

      <div className="linkbar">
        <div className="linkbar-text">
          <b>Seu link de agendamento</b>
          <span className="muted small">Coloque no Instagram, no WhatsApp e no Google.</span>
        </div>
        <input readOnly aria-label="Link de agendamento" value={publicLink} onFocus={(e) => e.target.select()} />
        <button className="btn btn-quiet btn-sm" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>

      {preset === 'custom' && (
        <div className="range-row">
          <label className="field"><span>De</span>
            <input type="date" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
          </label>
          <label className="field"><span>Até</span>
            <input type="date" value={custom.to} min={custom.from} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
          </label>
        </div>
      )}

      {error && <p className="error" role="alert">{error}</p>}

      {!error && (
        <p className="summary">
          {active.length === 0
            ? `Nenhum horário marcado ${where}.`
            : `${active.length} ${active.length === 1 ? 'horário marcado' : 'horários marcados'} ${where}.`}
          {next && <> Próximo cliente: <b>{next.customerName}</b> às <b className="num">{timeIn(next.startsAt, tz)}</b>.</>}
        </p>
      )}

      {groups.length === 0 && !error && (
        <div className="empty">
          <h3>Agenda livre por aqui</h3>
          <p className="muted">Quando um cliente agendar pelo seu link, o horário aparece nesta tela.</p>
        </div>
      )}

      {groups.map((g) => (
        <section className="day" key={g.key}>
          <h2 className="day-title cap">{g.label}</h2>
          <div className="appts">
            {g.list.map((a) => {
              const off = a.status !== 'SCHEDULED';
              return (
                <article className={`appt ${off ? 'is-off' : ''}`} key={a.id}>
                  <div className="appt-time num">
                    {timeIn(a.startsAt, tz)}
                    <small>até {timeIn(a.endsAt, tz)}</small>
                  </div>
                  <div className="appt-main">
                    <b className="appt-name">{a.customerName}</b>
                    <span>{nameOf(services, a.serviceId)} com {nameOf(pros, a.professionalId)}</span>
                    <span className="muted small">{a.customerPhone || a.customerEmail}</span>
                  </div>
                  <div className="appt-actions">
                    {!off && <button className="btn btn-danger btn-sm" onClick={() => cancel(a.id)}>Cancelar</button>}
                    {off && <span className="badge">{a.status === 'CANCELLED' ? 'Cancelado' : 'Concluído'}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
