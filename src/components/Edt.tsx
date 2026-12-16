import { useEffect, useMemo, useState } from 'react';
import { stringToColour } from '../lib/color';

interface Program {
  code: string;
  name: string;
  faculty?: string;
}

interface CourseEvent {
  title: string;
  room: string;
  notes: string;
  start: string;
  end: string;
}

const STORAGE_KEY = 'edt-program';
// le numéro étudiant sert directement de code ADE (edt individuel)
const STUDENT_ID = /^\d{8}$/;

// lundi 00:00 de la semaine de d
const monday = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const time = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

async function api<T>(path: string): Promise<T> {
  const res = await fetch(path);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? `erreur ${res.status}`);
  return data as T;
}

function readProgram(): Program | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

function Search({ onPick }: { onPick: (program: Program) => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Program[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = q.trim();
    setError(null);
    if (term.length < 2 || STUDENT_ID.test(term)) return setResults(null);
    const t = setTimeout(() => {
      setLoading(true);
      api<Program[]>(`/api/programs?q=${encodeURIComponent(term)}`)
        .then(setResults, (e: Error) => {
          setResults(null);
          setError(e.message);
        })
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="edt-search">
      <div className="section-head">
        <h1 className="display-small">Ton emploi du temps</h1>
        <p className="body-large">Entre ton numéro étudiant ou cherche ton cursus.</p>
      </div>
      <label className="search-field">
        <i className="mdi mdi-magnify"></i>
        <input autoFocus placeholder="Numéro étudiant ou cursus (ex. L2 informatique)" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {STUDENT_ID.test(q.trim()) && (
        <div className="card results">
          <button type="button" onClick={() => onPick({ code: q.trim(), name: 'Mon emploi du temps', faculty: `Numéro étudiant ${q.trim()}` })}>
            <strong>Mon emploi du temps</strong>
            <span>Numéro étudiant {q.trim()}</span>
          </button>
        </div>
      )}
      {loading && <p className="body-medium muted">Recherche…</p>}
      {error && <p className="body-medium muted">Impossible de chercher : {error}</p>}
      {results?.length === 0 && <p className="body-medium muted">Aucun cursus ne correspond.</p>}
      {results && results.length > 0 && (
        <div className="card results">
          {results.map((p) => (
            <button type="button" key={p.code} onClick={() => onPick(p)}>
              <strong>{p.name}</strong>
              <span>{p.faculty ?? p.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Week({ program, onChange }: { program: Program; onChange: () => void }) {
  const [events, setEvents] = useState<CourseEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [start, setStart] = useState(() => monday(new Date()));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setEvents(null);
    setError(null);
    api<CourseEvent[]>(`/api/calendar?code=${encodeURIComponent(program.code)}`).then(setEvents, (e: Error) =>
      setError(e.message),
    );
  }, [program.code, attempt]);

  const days = useMemo(() => {
    const week = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      return { date, events: (events ?? []).filter((e) => sameDay(new Date(e.start), date)) };
    });
    // samedi et dimanche seulement s'il y a cours
    return week.filter((d, i) => i < 5 || d.events.length > 0);
  }, [events, start]);

  const today = new Date();
  const thisWeek = sameDay(start, monday(today));

  return (
    <div>
      <div className="edt-head">
        <div>
          <h1 className="headline-small">{program.name}</h1>
          {program.faculty && STUDENT_ID.test(program.code) && <p className="body-medium muted">{program.faculty}</p>}
          <p className="body-medium muted">
            Semaine du {start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="edt-actions">
          <button type="button" className="icon-btn" onClick={() => setStart(addDays(start, -7))} aria-label="Semaine précédente">
            <i className="mdi mdi-chevron-left"></i>
          </button>
          <button type="button" className={`btn ${thisWeek ? 'btn-tonal' : 'btn-contained'}`} onClick={() => setStart(monday(today))}>
            <i className="mdi mdi-calendar-today"></i>Aujourd'hui
          </button>
          <button type="button" className="icon-btn" onClick={() => setStart(addDays(start, 7))} aria-label="Semaine suivante">
            <i className="mdi mdi-chevron-right"></i>
          </button>
          <button type="button" className="icon-btn" onClick={onChange} aria-label="Changer de cursus" title="Changer de cursus">
            <i className="mdi mdi-swap-horizontal"></i>
          </button>
        </div>
      </div>

      {error && (
        <div className="card info">
          <span className="avatar avatar-48">
            <i className="mdi mdi-cloud-off-outline"></i>
          </span>
          <p>
            ADE ne répond pas ({error}).{' '}
            <button type="button" className="link-btn" onClick={() => setAttempt(attempt + 1)}>
              Réessayer
            </button>
          </p>
        </div>
      )}
      {events?.length === 0 && (
        <p className="body-medium muted">
          Aucun cours cette année pour {STUDENT_ID.test(program.code) ? 'ce numéro étudiant' : 'ce cursus'} : vérifie-le.
        </p>
      )}
      {!events && !error && <p className="body-medium muted">Chargement…</p>}
      {events && (
        <div className="week" style={{ '--days': days.length } as React.CSSProperties}>
          {days.map(({ date, events }) => (
            <section key={date.toDateString()} className={`card day${sameDay(date, today) ? ' today' : ''}`}>
              <h2>{date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}</h2>
              <div className="events">
                {events.length === 0 && <p className="body-small muted">Pas de cours</p>}
                {events.map((e, i) => (
                  <div key={i} className="event">
                    <time>{time(e.start)}</time>
                    <div style={{ background: stringToColour(e.title) }} title={e.notes}>
                      <strong>{e.title}</strong>
                      <span>{[e.room, `${time(e.start)} → ${time(e.end)}`].filter(Boolean).join(' · ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

const APP_STORE = 'https://apps.apple.com/fr/app/unicenotes/id1668992337';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=fr.hugofnm.unicenotes';
const CODE = /^[A-Za-z0-9_-]{1,32}$/;

// liens partagés depuis l'app : /edt/{code} et /edt/course/{hash}, mêmes formes que unicenotes://
type Link = { kind: 'edt'; code: string } | { kind: 'course'; hash: string };

function parseLink(pathname: string): Link | null {
  const course = /^\/edt\/course\/([0-9A-Za-z]{7})\/?$/.exec(pathname);
  if (course) return { kind: 'course', hash: course[1] };
  const edt = /^\/edt\/([^/]+)\/?$/.exec(pathname);
  const code = edt && decodeURIComponent(edt[1]);
  return code && CODE.test(code) ? { kind: 'edt', code } : null;
}

const appUrl = (link: Link) => (link.kind === 'edt' ? `unicenotes://edt/${link.code}` : `unicenotes://edt/course/${link.hash}`);
const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

// tente d'ouvrir l'app, propose le store si elle n'est pas installée
function OpenInApp({ link, onWeb }: { link: Link; onWeb: () => void }) {
  const url = appUrl(link);
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  useEffect(() => {
    location.href = url;
  }, [url]);

  return (
    <div className="edt-search">
      <div className="section-head">
        <h1 className="display-small">{link.kind === 'edt' ? 'Emploi du temps partagé' : 'Cours partagé'}</h1>
        <p className="body-large">Ouverture dans UniceNotes… Si rien ne se passe, l'appli n'est peut-être pas installée.</p>
      </div>
      <div className="store-buttons">
        <a className="btn btn-contained" href={url}><i className="mdi mdi-open-in-app"></i>Ouvrir dans l'appli</a>
        <a className="btn btn-tonal" href={ios ? APP_STORE : PLAY_STORE}>
          <i className={`mdi ${ios ? 'mdi-apple' : 'mdi-google-play'}`}></i>Installer UniceNotes
        </a>
        <button type="button" className="btn btn-tonal" onClick={onWeb}><i className="mdi mdi-web"></i>Voir sur le web</button>
      </div>
    </div>
  );
}

// nom du cursus d'un lien : retrouvé par son code, sinon le code lui-même
function linkedProgram(code: string): Program {
  return STUDENT_ID.test(code)
    ? { code, name: 'Emploi du temps', faculty: `Numéro étudiant ${code}` }
    : { code, name: code };
}

export default function Edt() {
  const [link, setLink] = useState<Link | null>(() => parseLink(location.pathname));
  const [web, setWeb] = useState(() => !isMobile());
  const [program, setProgram] = useState<Program | null>(() =>
    link?.kind === 'edt' ? linkedProgram(link.code) : readProgram(),
  );

  useEffect(() => {
    if (link?.kind !== 'edt' || STUDENT_ID.test(link.code)) return;
    api<Program[]>(`/api/programs?q=${encodeURIComponent(link.code)}`)
      .then((list) => {
        const found = list.find((p) => p.code === link.code);
        if (found) setProgram((current) => (current?.code === found.code ? found : current));
      })
      .catch(() => {});
  }, [link]);

  // un lien partagé s'affiche sans remplacer le cursus retenu
  const leaveLink = () => {
    if (!link) return;
    history.replaceState(null, '', '/edt');
    setLink(null);
  };
  const pick = (p: Program) => {
    leaveLink();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    setProgram(p);
  };
  const reset = () => {
    if (link) leaveLink();
    else localStorage.removeItem(STORAGE_KEY);
    setProgram(null);
  };

  if (link && !web) return <OpenInApp link={link} onWeb={() => setWeb(true)} />;
  return program ? <Week program={program} onChange={reset} /> : <Search onPick={pick} />;
}
