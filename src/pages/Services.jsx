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
    if (Number.isNaN(priceCents)) return setError('Informe um preço válido, como 50 ou 49,90.');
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
    setError('');
    setForm({ name: s.name, description: s.description || '', duration: String(s.durationMinutes), price: (s.priceCents / 100).toFixed(2).replace('.', ',') });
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
      <div className="page-head">
        <div>
          <h1>Serviços</h1>
          <p className="muted">É a tabela de preços que o cliente vê na hora de agendar.</p>
        </div>
      </div>

      <div className="split">
        <div>
          {list.length === 0 ? (
            <div className="empty">
              <h3>Nenhum serviço cadastrado</h3>
              <p className="muted">Comece com o corte. Preencha o formulário ao lado.</p>
            </div>
          ) : (
            <div className="menu">
              {list.map((s) => (
                <div className={`menu-item ${s.active ? '' : 'is-off'}`} key={s.id}>
                  <div className="menu-line">
                    <span className="menu-name">{s.name}</span>
                    <span className="leader" aria-hidden="true" />
                    <span className="menu-price num">{money(s.priceCents)}</span>
                  </div>
                  <div className="menu-sub">
                    {s.durationMinutes} min{s.description ? `. ${s.description}` : ''}
                    {!s.active && <span className="badge badge-off">Desativado</span>}
                  </div>
                  <div className="menu-actions">
                    <button className="text-btn" onClick={() => edit(s)}>Editar</button>
                    <button className="text-btn" onClick={() => toggle(s)}>{s.active ? 'Desativar' : 'Reativar'}</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form className="panel aside-sticky" onSubmit={save}>
          <h2>{editing ? 'Editar serviço' : 'Novo serviço'}</h2>
          <label className="field"><span>Nome</span>
            <input value={form.name} onChange={set('name')} required maxLength={120} placeholder="Corte masculino" />
          </label>
          <label className="field"><span>Descrição</span>
            <input value={form.description} onChange={set('description')} maxLength={500} placeholder="Opcional" />
          </label>
          <div className="two">
            <label className="field"><span>Duração (min)</span>
              <input type="number" min="5" max="480" step="5" value={form.duration} onChange={set('duration')} required />
            </label>
            <label className="field"><span>Preço (R$)</span>
              <input inputMode="decimal" value={form.price} onChange={set('price')} placeholder="40,00" required />
            </label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn">{editing ? 'Salvar alterações' : 'Adicionar serviço'}</button>
            {editing && (
              <button type="button" className="btn btn-quiet" onClick={() => { setEditing(null); setForm(empty); setError(''); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
