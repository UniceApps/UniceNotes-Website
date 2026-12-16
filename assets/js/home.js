import { useEffect, useRef } from 'react';
import { html, Link, stringToColour, useTheme } from './app.js';

const WAVE = [0, 14, -8, 14, -4, 10, 0].map((deg) => ({ transform: `rotate(${deg}deg)` }));
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// apparition au scroll, en cascade dans chaque groupe
function useReveal(ref) {
  useEffect(() => {
    const root = ref.current;
    const items = [...root.querySelectorAll('[data-reveal]')];
    root.querySelectorAll('[data-reveal-group]').forEach((group) =>
      [...group.children].forEach((el, i) => {
        el.style.setProperty('--d', `${i * 90}ms`);
        items.push(el);
      }),
    );
    items.forEach((el) => el.classList.add('reveal'));
    if (reduceMotion() || !('IntersectionObserver' in window)) return items.forEach((el) => el.classList.add('in'));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function Home() {
  const { dark, toggle } = useTheme();
  const ref = useRef(null);
  const waveRef = useRef(null);
  const wave = () => !reduceMotion() && waveRef.current?.animate(WAVE, { duration: 1400, easing: 'ease-in-out' });
  useReveal(ref);
  useEffect(() => {
    const t = setTimeout(wave, 600);
    return () => clearTimeout(t);
  }, []);

  return html`
  <main id="top" ref=${ref}>
    <section className="wrap hero">
      <div className="hero-text" data-reveal-group>
        <h1 className="display-large" onMouseEnter=${wave}>Salut ! <span className="wave" ref=${waveRef}>👋</span></h1>
        <p className="headline-small">UniceNotes, c'est ton ENT. Dans ta poche.</p>
        <p className="body-large">Emploi du temps, prochain cours, Moodle, PronoteCampus, Outlook… Une appli pensée pour les étudiants, par des étudiants. Gratuite, sans pub, open source.</p>
        <div className="store-buttons">
          <a className="btn btn-contained" href="https://apps.apple.com/fr/app/unicenotes/id1668992337" target="_blank" rel="noopener"><i className="mdi mdi-apple"></i>App Store</a>
          <a className="btn btn-tonal" href="https://play.google.com/store/apps/details?id=fr.hugofnm.unicenotes" target="_blank" rel="noopener"><i className="mdi mdi-google-play"></i>Google Play</a>
          <${Link} className="btn btn-tonal" to="/edt"><i className="mdi mdi-calendar-month"></i>EDT sur le web</${Link}>
        </div>
        <p className="body-small">iOS et Android · sur le web pour l'EDT · Licence MIT</p>
      </div>
      <div className="hero-shot" data-reveal>
        <img src="/assets/img/screenshot-home.png" alt="Écran d'accueil de UniceNotes : Salut ! 👋, Prochain Cours et cours à suivre" />
      </div>
    </section>

    <section id="fonctions" className="wrap features">
      <div className="section-head" data-reveal>
        <h2 className="display-small">Tout ce qu'il te faut. Rien de plus.</h2>
        <p className="body-large">L'ENT, mais lisible sur un téléphone.</p>
      </div>

      <div className="grid" data-reveal-group>
        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-calendar-edit"></i></span>
            <div><strong>Emploi du temps</strong><span>Ton EDT ADE, toujours à jour</span></div>
          </div>
          <div className="card-content">
            <p className="body-medium">Choisis ton cursus une fois, retrouve tes cours par jour ou par semaine. Chaque matière garde sa couleur.</p>
            <div className="events">
              <div className="event"><time>10:15</time><div style=${{ background: stringToColour("CM Algorithmique") }}><strong>CM Algorithmique</strong><span>Amphi 2 · 10:15 → 12:15</span></div></div>
              <div className="event"><time>14:00</time><div style=${{ background: stringToColour("TD Analyse") }}><strong>TD Analyse</strong><span>M.204 · 14:00 → 16:00</span></div></div>
              <div className="event"><time>16:15</time><div style=${{ background: stringToColour("TP Réseaux") }}><strong>TP Réseaux</strong><span>PV 312 · 16:15 → 18:15</span></div></div>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-school-outline"></i></span>
            <div><strong>ENT</strong><span>Tes services en un tap</span></div>
          </div>
          <div className="card-content">
            <p className="body-medium">Outlook, Moodle, PronoteCampus, Mon dossier Web, la BU… Tout l'intranet rangé au même endroit.</p>
            <div className="ent-grid">
              <div className="ent-tile"><span className="avatar avatar-36"><img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/images/ent/outlook.png" alt="" /></span><div><strong>Outlook</strong><span>Mail</span></div></div>
              <div className="ent-tile"><span className="avatar avatar-36"><img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/images/ent/moodle.png" alt="" /></span><div><strong>Moodle</strong><span>Cours</span></div></div>
              <div className="ent-tile"><span className="avatar avatar-36"><i className="mdi mdi-calculator-variant"></i></span><div><strong>PronoteCampus</strong><span>Notes</span></div></div>
              <div className="ent-tile"><span className="avatar avatar-36"><img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/images/ent/univ.png" alt="" /></span><div><strong>UniCA</strong><span>Intranet</span></div></div>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-timer-sand"></i></span>
            <div><strong>Widget</strong><span>Prochains Cours, sur ton écran d'accueil</span></div>
          </div>
          <div className="card-content">
            <p className="body-medium">Plus besoin d'ouvrir l'appli pour savoir où courir. Sur iOS et Android, en petit ou moyen format.</p>
            <div className="widget">
              <div className="widget-head"><i className="mdi mdi-school"></i>UniceNotes</div>
              <div className="widget-body"><small>Prochain Cours</small><strong>TD Analyse</strong><span>Salle M.204</span></div>
              <span className="widget-time">14:00</span>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-auto-fix"></i></span>
            <div><strong>Icône et thèmes</strong><span>Change la tête de l'appli</span></div>
          </div>
          <div className="card-content">
            <p className="body-medium">Des icônes alternatives créées par la communauté. Choisis la tienne ^^</p>
            <div className="icon-grid">
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/ios/default.png" alt="Défaut" title="Défaut" />
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/icons/icon_ios6.png" alt="iOS 6" title="iOS 6" />
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/icons/icon_melted.png" alt="Melted" title="Melted" />
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/icons/icon_monaco.png" alt="Monaco" title="Monaco" />
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/icons/icon_beach.png" alt="Beach" title="Beach" />
              <img src="https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/src/assets/icons/icon_ardente.png" alt="Ardente" title="Ardente" />
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-flower"></i></span>
            <div><strong>Mode sombre</strong><span>Suit le réglage de ton téléphone</span></div>
          </div>
          <div className="card-content" style=${{ alignItems: "flex-start" }}>
            <p className="body-medium">Clair le jour, sombre pour les révisions de minuit. Essaie ici :</p>
            <button type="button" className="btn btn-tonal" onClick=${toggle}><i className=${`mdi ${dark ? "mdi-white-balance-sunny" : "mdi-weather-night"}`}></i><span>${dark ? "Passer en clair" : "Passer en sombre"}</span></button>
          </div>
        </article>

        <article className="card">
          <div className="card-title">
            <span className="avatar avatar-40"><i className="mdi mdi-calendar-sync-outline"></i></span>
            <div><strong>Hors ligne</strong><span>Ton EDT, même sans réseau</span></div>
          </div>
          <div className="card-content">
            <p className="body-medium">Le Wi-Fi de l'amphi a encore lâché ? Ton emploi du temps reste consultable. Et si ADE est indisponible, l'appli te le dit franchement.</p>
          </div>
        </article>
      </div>
    </section>

    <section id="open-source" className="wrap open-source">
      <div className="os-grid" data-reveal-group>
        <div className="os-text">
          <h2 className="display-small">Par les étudiants, pour les étudiants.</h2>
          <p className="body-large">UniceNotes est développée sur notre temps libre et publiée sous licence MIT. Le code est sur GitHub : lis-le, signale un bug, propose une amélioration.</p>
        </div>
        <div className="chip-stack">
          <a className="chip" href="https://github.com/UniceApps/UniceNotes" target="_blank" rel="noopener"><i className="mdi mdi-source-branch"></i>Code source · UniceApps/UniceNotes</a>
          <a className="chip" href="https://github.com/UniceApps/UniceNotes/issues" target="_blank" rel="noopener"><i className="mdi mdi-bug"></i>Signaler un bug</a>
          <a className="chip" href="/support"><i className="mdi mdi-email-outline"></i>Support</a>
        </div>
      </div>

      <div className="card info" data-reveal>
        <span className="avatar avatar-48"><i className="mdi mdi-information"></i></span>
        <p>UniceNotes n'est lié d'aucune forme à l'Université Côte d'Azur, Polytech Nice Sophia Antipolis ou à l'I.U.T. de Nice Côte d'Azur.</p>
      </div>
    </section>
  </main>
`;
}
