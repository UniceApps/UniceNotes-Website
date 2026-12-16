import { createContext, createElement, lazy, Suspense, useContext, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';

export const html = htm.bind(createElement);

// chaque matière garde sa couleur (port de src/utils/color.ts)
export function stringToColour(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  let c = '#';
  for (let j = 0; j < 3; j++) {
    const v = (h >> (j * 8)) & 0xff;
    c += Math.round(v + (255 - v) * 0.5).toString(16).padStart(2, '0');
  }
  return c;
}

// thème
const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

function useThemeState() {
  const root = document.documentElement;
  const [theme, setTheme] = useState(root.getAttribute('data-theme'));
  useEffect(() => {
    root.setAttribute('data-theme', theme);
  }, [theme]);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const follow = (e) => !localStorage.getItem('unicenotes-theme') && setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', follow);
    return () => mq.removeEventListener('change', follow);
  }, []);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('unicenotes-theme', next);
    setTheme(next);
  };
  return { dark: theme === 'dark', toggle };
}

// routeur : /credits et /credits.html mènent à la même page
const RouterContext = createContext(null);
const normalize = (path) => path.replace(/\.html$/, '').replace(/\/+$/, '') || '/';

export function navigate(to) {
  history.pushState(null, '', to);
  dispatchEvent(new PopStateEvent('popstate'));
}

export function Link({ to, children, ...props }) {
  const onClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };
  return html`<a href=${to} onClick=${onClick} ...${props}>${children}</a>`;
}

function usePath() {
  const [path, setPath] = useState(normalize(location.pathname));
  useEffect(() => {
    const update = () => {
      setPath(normalize(location.pathname));
      if (!location.hash) scrollTo(0, 0);
    };
    addEventListener('popstate', update);
    return () => removeEventListener('popstate', update);
  }, []);
  return path;
}

const Home = lazy(() => import('./home.js'));
const Edt = lazy(() => import('./edt.js'));
const pages = () => import('./pages.js');
const Credits = lazy(() => pages().then((m) => ({ default: m.Credits })));
const Markdown = lazy(() => pages().then((m) => ({ default: m.MarkdownPage })));
const Support = lazy(() => pages().then((m) => ({ default: m.Support })));
const Get = lazy(() => pages().then((m) => ({ default: m.Get })));

const ROUTES = {
  '/': { page: Home, title: 'UniceNotes — Votre ENT. Dans votre poche.' },
  '/edt': { page: Edt, title: 'Emploi du temps — UniceNotes' },
  '/credits': { page: Credits, title: 'Mentions légales — UniceNotes' },
  '/eula': { page: Markdown, props: { src: '/EULA.MD' }, title: "Conditions d'utilisation — UniceNotes" },
  '/privacy': { page: Markdown, props: { src: '/PRIVACY.MD' }, title: 'Confidentialité — UniceNotes' },
  '/support': { page: Support, title: 'Support — UniceNotes' },
  '/get': { page: Get, title: 'Télécharger UniceNotes' },
};

function AppBar({ path }) {
  const { dark, toggle } = useTheme();
  const brand = useRef(null);
  // logo : rotation lente et souple, comme l'écran d'accueil de l'appli
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...brand.current.querySelectorAll('img')].map((img) =>
      img.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }, { transform: 'rotate(0)' }], {
        duration: 18000,
        iterations: Infinity,
        easing: 'cubic-bezier(0.34,1.56,0.64,1)',
      }),
    );
    return () => animations.forEach((a) => a.cancel());
  }, []);
  const section = (id) => (path === '/' ? `#${id}` : `/#${id}`);

  return html`<header className="appbar">
    <div className="wrap">
      <${Link} to="/" className="brand" ref=${brand}>
        <img className="logo-light" src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/color.png" alt="" />
        <img className="logo-dark" src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/white.png" alt="" />
        UniceNotes
      </${Link}>
      <nav className="nav">
        <div className="nav-links">
          <a href=${section('fonctions')}>Fonctionnalités</a>
          <${Link} to="/edt" className=${path === '/edt' ? 'active' : ''}>EDT web</${Link}>
          <${Link} to="/support" className=${path === '/support' ? 'active' : ''}>Support</${Link}>
        </div>
        <button type="button" className="icon-btn" onClick=${toggle} aria-label="Changer de thème">
          <i className=${`mdi ${dark ? 'mdi-white-balance-sunny' : 'mdi-weather-night'}`}></i>
        </button>
      </nav>
    </div>
  </header>`;
}

function Footer() {
  return html`<footer className="footer">
    <div className="wrap">
      <span className="footer-sign">❤️ Fièrement développé par un SI</span>
      <div className="footer-links">
        <${Link} to="/edt">EDT web</${Link}>
        <${Link} to="/credits">Crédits</${Link}>
        <${Link} to="/privacy">Confidentialité</${Link}>
        <${Link} to="/eula">Conditions</${Link}>
        <a href="https://github.com/hugofnm">@hugofnm</a>
      </div>
    </div>
  </footer>`;
}

function NotFound() {
  return html`<main className="wrap page">
    <h1 className="display-small">Page introuvable</h1>
    <p className="body-large">Cette page n'existe pas (ou plus).</p>
    <${Link} className="btn btn-contained" to="/"><i className="mdi mdi-home"></i>Accueil</${Link}>
  </main>`;
}

function App() {
  const theme = useThemeState();
  const path = usePath();
  const route = ROUTES[path];
  useEffect(() => {
    document.title = route?.title ?? 'UniceNotes';
  }, [route]);
  // ancre (/#fonctions) une fois la page affichée
  useEffect(() => {
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 100);
  }, [path]);

  const Page = route?.page ?? NotFound;
  return html`<${ThemeContext.Provider} value=${theme}>
    <${AppBar} path=${path} />
    <${Suspense} fallback=${html`<main className="wrap page"><p className="body-medium muted">Chargement…</p></main>`}>
      <${Page} key=${path} ...${route?.props ?? {}} />
    </${Suspense}>
    <${Footer} />
  </${ThemeContext.Provider}>`;
}

createRoot(document.getElementById('root')).render(html`<${App} />`);
