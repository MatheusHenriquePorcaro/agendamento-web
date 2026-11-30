import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { addDaysISO, api, money, timeIn, todayISO } from '../api.js';
import BrandMark from '../components/BrandMark.jsx';

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
const noon = (iso) => new Date(iso + 'T12:00:00');
const isoWeekday = (iso) => (noon(iso).getDay() === 0 ? 7 : noon(iso).getDay());
const weekdayShort = (iso) => noon(iso).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
const monthShort = (iso) => noon(iso).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
const hourIn = (iso, tz) =>
  parseInt(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz }).format(new Date(iso)), 10) % 24;

function downloadICS({ id, startsAt, endsAt, title }) {
  const f = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const esc = (t) => t.replace(/([,;\\])/g, '\\$1');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//agendamento//PT-BR', 'BEGIN:VEVENT',
    `UID:${id}@agendamento`, `DTSTAMP:${f(new Date().toISOString())}`,
    `DTSTART:${f(startsAt)}`, `DTEND:${f(endsAt)}`, `SUMMARY:${esc(title)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agendamento.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** O "cartão de horário": vai se preenchendo conforme o cliente escolhe. */
function Ticket({ bizName, service, proName, slot, tz, done }) {
  const day = slot
    ? new Date(slot).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz })
    : null;
  return (
    <div className={`ticket ${slot ? '' : 'ticket-empty'}`} aria-live="polite">
      {done && <span className="stamp">Confirmado</span>}
      <div className="ticket-top">
        <BrandMark name={bizName} />
      </div>
      <dl>
        <div><dt>Serviço</dt><dd>{service ? service.name : 'Escolha um serviço'}</dd></div>
        <div><dt>Profissional</dt><dd>{proName}</dd></div>
        <div><dt>Dia</dt><dd className="cap">{day || 'Escolha o dia'}</dd></div>
        <div><dt>Horário</dt><dd className="ticket-time num">{slot ? timeIn(slot, tz) : '--:--'}</dd></div>
      </dl>
      <div className="ticket-perf" aria-hidden="true" />
      <div className="ticket-foot">
        <span>Valor</span>
        <b className="num">{service ? money(service.priceCents) : 'R$ 0,00'}</b>
      </div>
    </div>
  );
}

/** Página que o CLIENTE FINAL usa (sem login). */
export default function PublicBooking() {
  const { slug } = useParams();
  const [biz, setBiz] = useState(null);
  const [services, setServices] = useState([]);
  const [pros, setPros] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [proId, setProId] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState('');
  const [reload, setReload] = useState(0);
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '' });
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  const [fatal, setFatal] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDaysISO(todayISO(), i)), []);
  const openDays = biz?.workingDays || ALL_DAYS;

  useEffect(() => {
    const base = `/api/public/${slug}`;
    Promise.all([
      api(base, { auth: false }),
      api(`${base}/services`, { auth: false }),
      api(`${base}/professionals`, { auth: false }),
    ])
      .then(([b, s, p]) => {
        setBiz(b);
        setServices(s);
        setPros(p);
        const open = b.workingDays || ALL_DAYS;
        setDate(days.find((d) => open.includes(isoWeekday(d))) || days[0]);
      })
      .catch((e) => setFatal(e.status === 404 ? 'Não encontramos este estabelecimento.' : e.message));
  }, [slug, days]);

  useEffect(() => {
    setSlot('');
    setSlots(null);
    if (!serviceId || !date) return undefined;
    let cancelled = false;
    const q = new URLSearchParams({ serviceId, date });
    if (proId) q.set('professionalId', proId);
    api(`/api/public/${slug}/availability?${q}`, { auth: false })
      .then((r) => { if (!cancelled) setSlots(r.slots); })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [slug, serviceId, proId, date, reload]);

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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
      if (err.status === 409) setReload((n) => n + 1); // alguém pegou o horário: recarrega a lista
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setDone(null);
    setServiceId('');
    setProId('');
    setSlot('');
    setSlots(null);
    setError('');
  }

  if (fatal) {
    return (
      <div className="book">
        <div className="empty"><h3>{fatal}</h3><p className="muted">Confira o link com o estabelecimento.</p></div>
      </div>
    );
  }
  if (!biz) return <p className="center muted">Carregando…</p>;

  const tz = biz.timezone;
  const service = services.find((s) => s.id === serviceId);
  const proName = proId ? pros.find((p) => p.id === proId)?.name : 'Qualquer profissional livre';
  const initials = biz.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const groups = [['Manhã', []], ['Tarde', []], ['Noite', []]];
  (slots || []).forEach((s) => {
    const h = hourIn(s, tz);
    groups[h < 12 ? 0 : h < 18 ? 1 : 2][1].push(s);
  });

  if (done) {
    return (
      <div className="book book-done">
        <h1>Tudo certo, {form.customerName.split(' ')[0]}.</h1>
        <p className="muted">Enviamos a confirmação para {form.customerEmail}.</p>
        <Ticket bizName={biz.name} service={service} proName={done.professionalName || proName}
                slot={done.startsAt} tz={tz} done />
        <div className="btn-row center-row">
          <button className="btn" onClick={() => downloadICS({
            id: done.id, startsAt: done.startsAt, endsAt: done.endsAt, title: `${service?.name || 'Horário'} - ${biz.name}`,
          })}>Adicionar ao calendário</button>
          <button className="btn btn-quiet" onClick={reset}>Fazer outro agendamento</button>
        </div>
      </div>
    );
  }

  return (
    <div className="book">
      <header className="book-head">
        <span className="mono" aria-hidden="true">{initials}</span>
        <div>
          <h1>{biz.name}</h1>
          <p className="muted">Escolha o serviço, o dia e o horário. Leva menos de um minuto.</p>
        </div>
      </header>

      <div className="book-grid">
        <div className="book-steps">
          {services.length === 0 && (
            <div className="empty"><h3>Sem serviços disponíveis</h3><p className="muted">Este estabelecimento ainda não abriu a agenda.</p></div>
          )}

          <section className="step">
            <div className="step-head"><span className="step-num">1</span><h2>Serviço</h2></div>
            {services.map((s) => (
              <label key={s.id} className="choice">
                <input type="radio" name="service" checked={serviceId === s.id} onChange={() => setServiceId(s.id)} />
                <span className="menu-line">
                  <span className="menu-name">{s.name}</span>
                  <span className="leader" aria-hidden="true" />
                  <span className="menu-price num">{money(s.priceCents)}</span>
                </span>
                <span className="menu-sub">{s.durationMinutes} min{s.description ? `. ${s.description}` : ''}</span>
              </label>
            ))}
          </section>

          {serviceId && (
            <section className="step">
              <div className="step-head"><span className="step-num">2</span><h2>Profissional</h2></div>
              <div className="chips">
                <button type="button" className="chip chip-wide" aria-pressed={proId === ''} onClick={() => setProId('')}>Qualquer um</button>
                {pros.map((p) => (
                  <button type="button" key={p.id} className="chip chip-wide" aria-pressed={proId === p.id} onClick={() => setProId(p.id)}>
                    {p.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {serviceId && (
            <section className="step">
              <div className="step-head"><span className="step-num">3</span><h2>Dia e horário</h2></div>
              <div className="dates" role="group" aria-label="Dia">
                {days.map((d) => (
                  <button type="button" key={d} className="date" aria-pressed={date === d}
                          disabled={!openDays.includes(isoWeekday(d))} onClick={() => setDate(d)}>
                    <span className="date-wd">{weekdayShort(d)}</span>
                    <span className="date-num num">{noon(d).getDate()}</span>
                    <span className="date-mo">{monthShort(d)}</span>
                  </button>
                ))}
              </div>
              <label className="field other-date"><span>Outra data</span>
                <input type="date" min={todayISO()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
              </label>

              {slots === null && <p className="muted">Buscando horários…</p>}
              {slots && slots.length === 0 && (
                <p className="muted">Sem horários livres neste dia. Escolha outra data.</p>
              )}
              {groups.map(([label, list]) => list.length > 0 && (
                <div key={label}>
                  <p className="group-label">{label}</p>
                  <div className="slots">
                    {list.map((s) => (
                      <button type="button" key={s} className="slot num" aria-pressed={slot === s} onClick={() => setSlot(s)}>
                        {timeIn(s, tz)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {slot && (
            <form className="step" onSubmit={confirm}>
              <div className="step-head"><span className="step-num">4</span><h2>Seus dados</h2></div>
              <div className="ticket-inline">
                <Ticket bizName={biz.name} service={service} proName={proName} slot={slot} tz={tz} />
              </div>
              <label className="field"><span>Nome</span>
                <input value={form.customerName} onChange={set('customerName')} required maxLength={120} autoComplete="name" />
              </label>
              <label className="field"><span>E-mail</span>
                <input type="email" value={form.customerEmail} onChange={set('customerEmail')} required autoComplete="email" />
                <small>Enviamos a confirmação para este endereço.</small>
              </label>
              <label className="field"><span>Telefone ou WhatsApp</span>
                <input inputMode="tel" value={form.customerPhone} onChange={set('customerPhone')} maxLength={30} autoComplete="tel" />
                <small>Opcional.</small>
              </label>
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn btn-block" disabled={busy}>{busy ? 'Confirmando…' : 'Confirmar horário'}</button>
            </form>
          )}
          {!slot && error && <p className="error" role="alert">{error}</p>}
        </div>

        <aside className="ticket-aside">
          <Ticket bizName={biz.name} service={service} proName={proName} slot={slot || null} tz={tz} />
        </aside>
      </div>
    </div>
  );
}
