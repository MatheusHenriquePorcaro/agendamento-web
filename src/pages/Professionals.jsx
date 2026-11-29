import { useEffect, useState } from 'react';
import { api } from '../api.js';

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
      <h2>Profissionais</h2>
      <p className="muted">Cada profissional tem a própria agenda. O cliente pode escolher um ou deixar em "qualquer profissional".</p>
      <form className="card row" onSubmit={add}>
        <input className="grow" placeholder="Nome do profissional" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
        <button className="btn">Adicionar</button>
      </form>
      {error && <p className="error">{error}</p>}
      {list.map((p) => (
        <div className={`card row ${p.active ? '' : 'off'}`} key={p.id}>
          <div className="grow"><b>{p.name}</b> {!p.active && <span className="badge">Inativo</span>}</div>
          <button className="btn ghost small-btn" onClick={() => rename(p)}>Renomear</button>
          <button className="btn ghost small-btn" onClick={() => update(p, { active: !p.active })}>{p.active ? 'Desativar' : 'Reativar'}</button>
        </div>
      ))}
    </>
  );
}
