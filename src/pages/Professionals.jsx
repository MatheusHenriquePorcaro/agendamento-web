import { useEffect, useState } from 'react';
import { api } from '../api.js';

const TONES = ['#1D3557', '#B3302A', '#1F6F78', '#6B6B2A', '#6A3D5F'];
const toneOf = (name) => TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];
const initialsOf = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function Professionals() {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/api/professionals').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/api/professionals', { method: 'POST', body: { name } });
      setName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function update(p, changes) {
    setError('');
    try {
      await api(`/api/professionals/${p.id}`, { method: 'PUT', body: { name: p.name, active: p.active, ...changes } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function rename(p) {
    const novo = window.prompt('Novo nome:', p.name);
    if (novo && novo.trim()) update(p, { name: novo.trim() });
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Equipe</h1>
          <p className="muted">Cada profissional tem a própria agenda. O cliente escolhe um ou deixa "qualquer profissional".</p>
        </div>
      </div>

      <form className="inline-form" onSubmit={add}>
        <input aria-label="Nome do profissional" placeholder="Nome do novo profissional" value={name}
               onChange={(e) => setName(e.target.value)} required maxLength={120} />
        <button className="btn">Adicionar</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="rows">
        {list.map((p) => (
          <div className={`row-item ${p.active ? '' : 'is-off'}`} key={p.id}>
            <span className="avatar avatar-lg" style={{ background: toneOf(p.name) }} aria-hidden="true">{initialsOf(p.name)}</span>
            <div className="grow">
              <b>{p.name}</b>
              <div className="muted small">{p.active ? 'Recebe agendamentos' : 'Fora da agenda'}</div>
            </div>
            <button className="text-btn" onClick={() => rename(p)}>Renomear</button>
            <button
              className="switch" role="switch" aria-checked={p.active}
              aria-label={`${p.name} recebe agendamentos`}
              onClick={() => update(p, { active: !p.active })}
            />
          </div>
        ))}
      </div>
    </>
  );
}
