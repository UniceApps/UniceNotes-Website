import { useEffect, useMemo, useState } from 'react';
import { html, stringToColour } from './app.js';

const DAY_MS = 86400000;

// lundi 00:00 de la semaine de d
const monday = (d) => {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const time = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

async function api(path) {
  const res = await fetch(path);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? 'Erreur réseau');
  return data;
}

function Search({ onPick }) {
  const [q, setQ] = useState('');
  const [state, setState] = useState({ results: [] });

  useEffect(() => {
    if (q.trim().length < 2) return setState({ results: [] });
    const t = setTimeout(() => {
      setState((s) => ({ ...s, loading: true, error: null }));
      api(`/api/programs?q=${encodeURIComponent(q.trim())}`)
        .then((results) => setState({ results, done: true }))
        .catch((e) => setState({ results: [], error: e.message }));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return html`<div className="edt-search">
    <div className="section-head">
      <h1 className="display-small">Ton emploi du temps</h1>
      <p className="body-large">Sur Windows ou sur un ordi de la BU : choisis ton cursus, il est retenu pour la prochaine fois.</p>
    </div>
    <label className="search-field">
      <i className="mdi mdi-magnify"></i>
      <input autoFocus placeholder="Cherche ton cursus (ex. L2 informatique)" value=${q} onInput=${(e) => setQ(e.target.value)} />
    </label>
    ${state.loading && html`<p className="body-medium muted">Recherche…</p>`}
    ${state.error && html`<p className="body-medium muted">${state.error}</p>`}
    ${state.done && state.results.length === 0 && html`<p className="body-medium muted">Aucun cursus ne correspond.</p>`}
    ${state.results.length > 0 &&
    html`<div className="card results">
      ${state.results.map(
        (p) => html`<button type="button" key=${p.code} onClick=${() => onPick(p)}>
          <strong>${p.name}</strong><span>${p.faculty ?? p.code}</span>
        </button>`,
      )}
    </div>`}
  </div>`;
}

function Week({ program, onChange }) {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);
  const [start, setStart] = useState(() => monday(new Date()));
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setEvents(null);
    setError(null);
    api(`/api/calendar?code=${encodeURIComponent(program.code)}`).then(setEvents, (e) => setError(e.message));
  }, [program.code, reload]);

  const days = useMemo(() => {
    const list = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      return { date, events: (events ?? []).filter((e) => sameDay(new Date(e.start), date)) };
    });
    // samedi et dimanche seulement s'il y a cours
    return list.filter((d, i) => i < 5 || d.events.length);
  }, [events, start]);

  const today = new Date();
  const thisWeek = sameDay(start, monday(today));

  return html`<div>
    <div className="edt-head">
      <div>
        <h1 className="headline-small">${program.name}</h1>
        <p className="body-medium muted">Semaine du ${start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      <div className="edt-actions">
        <button type="button" className="icon-btn" onClick=${() => setStart(addDays(start, -7))} aria-label="Semaine précédente"><i className="mdi mdi-chevron-left"></i></button>
        <button type="button" className=${`btn ${thisWeek ? 'btn-tonal' : 'btn-contained'}`} onClick=${() => setStart(monday(today))}><i className="mdi mdi-calendar-today"></i>Aujourd'hui</button>
        <button type="button" className="icon-btn" onClick=${() => setStart(addDays(start, 7))} aria-label="Semaine suivante"><i className="mdi mdi-chevron-right"></i></button>
        <button type="button" className="icon-btn" onClick=${onChange} aria-label="Changer de cursus" title="Changer de cursus"><i className="mdi mdi-swap-horizontal"></i></button>
      </div>
    </div>
    ${error &&
    html`<div className="card info">
      <span className="avatar avatar-48"><i className="mdi mdi-cloud-off-outline"></i></span>
      <p>ADE ne répond pas (${error}). <button type="button" className="link-btn" onClick=${() => setReload(reload + 1)}>Réessayer</button></p>
    </div>`}
    ${!events && !error && html`<p className="body-medium muted">Chargement…</p>`}
    ${events &&
    html`<div className="week" style=${{ '--days': days.length }}>
      ${days.map(
        ({ date, events }) => html`<section key=${date.toDateString()} className=${`card day${sameDay(date, today) ? ' today' : ''}`}>
          <h2>${date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}</h2>
          <div className="events">
            ${events.length === 0 && html`<p className="body-small muted">Pas de cours</p>`}
            ${events.map(
              (e, i) => html`<div key=${i} className="event">
                <time>${time(e.start)}</time>
                <div style=${{ background: stringToColour(e.title ?? '') }} title=${e.notes}>
                  <strong>${e.title}</strong>
                  <span>${[e.room, `${time(e.start)} → ${time(e.end)}`].filter(Boolean).join(' · ')}</span>
                </div>
              </div>`,
            )}
          </div>
        </section>`,
      )}
    </div>`}
  </div>`;
}

export default function Edt() {
  const [program, setProgram] = useState(() => JSON.parse(localStorage.getItem('edt-program') ?? 'null'));
  const pick = (p) => {
    localStorage.setItem('edt-program', JSON.stringify(p));
    setProgram(p);
  };
  const reset = () => {
    localStorage.removeItem('edt-program');
    setProgram(null);
  };
  return html`<main className="wrap page edt">
    ${program ? html`<${Week} program=${program} onChange=${reset} />` : html`<${Search} onPick=${pick} />`}
  </main>`;
}
