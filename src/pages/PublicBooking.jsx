import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, dayIn, money, timeIn, todayISO } from '../api.js';

/** Página que o CLIENTE FINAL usa (sem login): escolhe serviço, profissional, horário e confirma. */
export default function PublicBooking() {
  const { slug } = useParams();
  const [biz, setBiz] = useState(null);
  const [services, setServices] = useState([]);
  const [pros, setPros] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [proId, setProId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState('');
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '' });
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  const [fatal, setFatal] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    const base = `/api/public/${slug}`;
    Promise.all([
      api(base, { auth: false }),
      api(`${base}/services`, { auth: false }),
      api(`${base}/professionals`, { auth: false }),
    ])
      .then(([b, s, p]) => { setBiz(b); setServices(s); setPros(p); })
      .catch((e) => setFatal(e.status === 404 ? 'Estabelecimento não encontrado.' : e.message));
  }, [slug]);

  useEffect(() => {
    setSlot('');
    setSlots(null);
    if (!serviceId || !date) return;
    const q = new URLSearchParams({ serviceId, date });
    if (proId) q.set('professionalId', proId);
    api(`/api/public/${slug}/availability?${q}`, { auth: false })
      .then((r) => setSlots(r.slots))
      .catch((e) => setError(e.message));
  }, [slug, serviceId, proId, date]);

  async function confirm(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api(`/api/public/${slug}/appointments`, {
        method: 'POST',
        auth: false,
        body: { serviceId, professionalId: proId || null, startsAt: slot, ...form },
      });
      setDone(r);
    } catch (err) {
      setError(err.message);
      if (err.status === 409) setSlot(''); // horário foi pego por outra pessoa
      setDate((d) => d); // força nova leitura abaixo
      const q = new URLSearchParams({ serviceId, date });
      if (proId) q.set('professionalId', proId);
      api(`/api/public/${slug}/availability?${q}`, { auth: false }).then((r) => setSlots(r.slots)).catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  if (fatal) return <div className="auth-wrap"><div className="card auth-card"><p className="error">{fatal}</p></div></div>;
  if (!biz) return <p className="center muted">Carregando…</p>;

  const service = services.find((s) => s.id === serviceId);

  if (done) {
    return (
      <div className="auth-wrap">
        <div className="card auth-card">
          <h2>Agendamento confirmado ✅</h2>
          <p><b>{biz.name}</b></p>
          <p className="cap">{dayIn(done.startsAt, biz.timezone)} às {timeIn(done.startsAt, biz.timezone)}</p>
          <p className="muted">Enviamos a confirmação para o seu e-mail.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="public">
      <header><h1>{biz.name}</h1><p className="muted">Agende seu horário online</p></header>

      {services.length === 0 && <p className="muted">Este estabelecimento ainda não tem serviços disponíveis.</p>}

      <div className="card">
        <h3>1. Escolha o serviço</h3>
        {services.map((s) => (
          <label key={s.id} className={`option ${serviceId === s.id ? 'selected' : ''}`}>
            <input type="radio" name="service" checked={serviceId === s.id} onChange={() => setServiceId(s.id)} />
            <span className="grow"><b>{s.name}</b> <span className="muted">· {s.durationMinutes} min</span>
              {s.description && <span className="muted small block">{s.description}</span>}</span>
            <b>{money(s.priceCents)}</b>
          </label>
        ))}
      </div>

      {serviceId && (
        <div className="card">
          <h3>2. Profissional e dia</h3>
          <label>Profissional
            <select value={proId} onChange={(e) => setProId(e.target.value)}>
              <option value="">Qualquer profissional</option>
              {pros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label>Dia<input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        </div>
      )}

      {serviceId && (
        <div className="card">
          <h3>3. Escolha o horário</h3>
          {slots === null && <p className="muted">Buscando horários…</p>}
          {slots && slots.length === 0 && <p className="muted">Sem horários livres neste dia. Tente outra data.</p>}
          <div className="slots">
            {(slots || []).map((s) => (
              <button type="button" key={s} className={`slot ${slot === s ? 'selected' : ''}`} onClick={() => setSlot(s)}>
                {timeIn(s, biz.timezone)}
              </button>
            ))}
          </div>
        </div>
      )}

      {slot && (
        <form className="card" onSubmit={confirm}>
          <h3>4. Seus dados</h3>
          <p className="muted small">{service?.name} · <span className="cap">{dayIn(slot, biz.timezone)}</span> às {timeIn(slot, biz.timezone)}</p>
          <label>Nome<input value={form.customerName} onChange={set('customerName')} required maxLength={120} /></label>
          <label>E-mail<input type="email" value={form.customerEmail} onChange={set('customerEmail')} required /></label>
          <label>Telefone / WhatsApp (opcional)<input value={form.customerPhone} onChange={set('customerPhone')} maxLength={30} /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Confirmando…' : 'Confirmar agendamento'}</button>
        </form>
      )}
      {!slot && error && <p className="error">{error}</p>}
    </div>
  );
}
