import { useEffect, useState } from 'react';
import { api, money } from '../api.js';

const empty = { name: '', description: '', duration: '30', price: '' };

export default function Services() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api('/api/services').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setError('');
    const priceCents = Math.round(parseFloat(String(form.price).replace(',', '.')) * 100);
    if (Number.isNaN(priceCents)) return setError('Informe um preço válido (ex.: 50 ou 49,90)');
    const body = {
      name: form.name,
      description: form.description,
      durationMinutes: parseInt(form.duration, 10),
      priceCents,
      active: true,
    };
    try {
      if (editing) await api(`/api/services/${editing}`, { method: 'PUT', body });
      else await api('/api/services', { method: 'POST', body });
      setForm(empty);
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(s) {
    setEditing(s.id);
    setForm({ name: s.name, description: s.description || '', duration: String(s.durationMinutes), price: (s.priceCents / 100).toFixed(2) });
  }

  async function toggle(s) {
    try {
      await api(`/api/services/${s.id}`, {
        method: 'PUT',
        body: { name: s.name, description: s.description, durationMinutes: s.durationMinutes, priceCents: s.priceCents, active: !s.active },
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2>Serviços</h2>
      <form className="card" onSubmit={save}>
        <h3>{editing ? 'Editar serviço' : 'Novo serviço'}</h3>
        <label>Nome<input value={form.name} onChange={set('name')} required maxLength={120} /></label>
        <label>Descrição (opcional)<input value={form.description} onChange={set('description')} maxLength={500} /></label>
        <div className="row">
          <label className="grow">Duração (minutos)<input type="number" min="5" max="480" step="5" value={form.duration} onChange={set('duration')} required /></label>
          <label className="grow">Preço (R$)<input value={form.price} onChange={set('price')} placeholder="50,00" required /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn">{editing ? 'Salvar alterações' : 'Adicionar'}</button>
          {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancelar edição</button>}
        </div>
      </form>

      {list.map((s) => (
        <div className={`card row ${s.active ? '' : 'off'}`} key={s.id}>
          <div className="grow">
            <b>{s.name}</b> <span className="muted">· {s.durationMinutes} min · {money(s.priceCents)}</span>
            {s.description && <div className="muted small">{s.description}</div>}
          </div>
          <button className="btn ghost small-btn" onClick={() => edit(s)}>Editar</button>
          <button className="btn ghost small-btn" onClick={() => toggle(s)}>{s.active ? 'Desativar' : 'Reativar'}</button>
        </div>
      ))}
    </>
  );
}
