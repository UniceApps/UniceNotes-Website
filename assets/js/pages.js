import { useEffect, useState } from 'react';
import { marked } from 'marked';
import { html, Link } from './app.js';

const APP_STORE = 'https://apps.apple.com/fr/app/unicenotes/id1668992337';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=fr.hugofnm.unicenotes';

function useText(url) {
  const [text, setText] = useState(null);
  useEffect(() => {
    fetch(url)
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then(setText, () => setText(''));
  }, [url]);
  return text;
}

// EULA.MD, PRIVACY.MD : fichiers du repo, servis avec le site
export function MarkdownPage({ src }) {
  const text = useText(src);
  if (text === null) return html`<main className="wrap page"><p className="body-medium muted">Chargement…</p></main>`;
  return html`<main className="wrap page prose" dangerouslySetInnerHTML=${{ __html: marked.parse(text) }}></main>`;
}

function License({ title, href, src, note }) {
  const [open, setOpen] = useState(false);
  const text = useText(open ? src : 'data:,');
  return html`<details className="card license" onToggle=${(e) => setOpen(e.target.open)}>
    <summary><strong>${title}</strong> <a href=${href} target="_blank" rel="noopener" onClick=${(e) => e.stopPropagation()}>${href.replace('https://github.com/', '@')}</a></summary>
    ${note && html`<p className="body-small muted">${note}</p>`}
    <pre>${open ? (text ?? 'Chargement…') : ''}</pre>
  </details>`;
}

const LICENSES = [
  { title: 'UniceNotes', href: 'https://github.com/UniceApps/UniceNotes', src: 'https://raw.githubusercontent.com/UniceApps/UniceNotes/refs/heads/main/LICENCE' },
  { title: 'React Native', href: 'https://github.com/facebook/react-native', src: 'https://raw.githubusercontent.com/facebook/react-native/refs/heads/main/LICENSE' },
  { title: 'Expo', href: 'https://github.com/expo/expo', src: 'https://raw.githubusercontent.com/expo/expo/refs/heads/main/LICENSE', note: 'Tous les composants Expo héritent de cette licence.' },
  { title: 'React Native Paper', href: 'https://github.com/callstack/react-native-paper', src: 'https://raw.githubusercontent.com/callstack/react-native-paper/refs/heads/master/LICENSE.md' },
  { title: 'React Navigation', href: 'https://github.com/react-navigation/react-navigation', src: 'https://raw.githubusercontent.com/react-navigation/react-navigation/refs/heads/main/packages/core/LICENSE' },
];

export function Credits() {
  return html`<main className="wrap page prose">
    <h1>Mentions légales</h1>
    <h2>Application sous licence MIT</h2>
    <p>Application développée par Hugo Meleiro (sous le pseudonyme hugofnm) et distribuée par Apple Distribution International Ltd. pour l'Apple App Store et Google Commerce Ltd. pour le Google Play Store.</p>
    <div className="chip-stack">
      <a className="chip" href="https://github.com/UniceApps/UniceNotes" target="_blank" rel="noopener"><i className="mdi mdi-source-branch"></i>Code source · UniceApps/UniceNotes</a>
      <a className="chip" href="/branding/Charte%20graphique.pdf"><i className="mdi mdi-palette-outline"></i>Charte graphique</a>
      <${Link} className="chip" to="/eula"><i className="mdi mdi-file-document-outline"></i>Conditions générales d'utilisation</${Link}>
      <${Link} className="chip" to="/privacy"><i className="mdi mdi-shield-account-outline"></i>Politique de confidentialité</${Link}>
      <${Link} className="chip" to="/support"><i className="mdi mdi-email-outline"></i>Contact</${Link}>
    </div>

    <h2>Licences</h2>
    <div className="licenses">${LICENSES.map((l) => html`<${License} key=${l.title} ...${l} />`)}</div>

    <h2>Marques</h2>
    <p>All I Want For Christmas Is You - Mariah Carey reprise au piano par <a href="https://www.youtube.com/watch?v=ES9MhTnnlag">Rousseau</a>. Cette musique est utilisée à des fins non-commerciales.</p>
    <p>Les logos ainsi que les marques Outlook® et Microsoft sont des marques déposées du groupe de sociétés Microsoft.</p>
    <p>La marque "Université Côte d'Azur" ainsi que ses logos sont des marques déposées et la propriété exclusive de l'Université Côte d'Azur.</p>
    <p>Les marques PRONOTE, PRONOTE Campus et leurs logos associés sont des marques déposées exclusives de la société INDEX ÉDUCATION.</p>
    <p>La marque Moodle et le logo Moodle sont des marques déposées de Moodle Pty Ltd (ou de ses entités associées).</p>
    <p>La marque "Izly by Crous" et ses logos associés sont des marques déposées du Centre National des Œuvres Universitaires et Scolaires (Cnous) et des Crous.</p>
  </main>`;
}

const FAQ = [
  ["L'emploi du temps affiché est incorrect.", html`Dans l'onglet EDT, touche les trois points en haut à droite puis « Voir un autre EDT ». Tape un mot clé de ton cursus (ex. Droit privé) et choisis-le. Sur ordi, l'<${Link} to="/edt">EDT web</${Link}> fonctionne pareil.`],
  ['Telle fonctionnalité de l\'application ne marche pas.', "Dans 90% des cas, se déconnecter de l'application (Mon Compte > Supprimer mes données) puis désinstaller et réinstaller l'application résout un certain nombre de problèmes."],
  ["J'ai changé de téléphone et mon application ne fonctionne plus...", "Le transfert de mot de passe entre téléphones est bloqué pour des raisons de sécurité. Supprime ton compte de l'application (Paramètres > Forcer la suppression des données) et reconnecte-toi."],
  ["Mon semestre n'est pas disponible. / Mes notes ne sont pas disponibles.", "Les semestres et les notes sont ajoutés au fur et à mesure par la direction des études de ton département. UniceNotes ne peut pas afficher les notes d'un semestre qui n'est pas encore disponible au visionnage."],
  [
    "J'ai un code d'erreur et je ne sais pas quoi faire.",
    html`<ul>
      <li>EC=0xL → Erreur au login</li>
      <li>EC=0xG → Erreur à la récupération des notes</li>
      <li>EC=0xC → Erreur à la récupération du calendrier</li>
      <li>EC=0xP → Erreur à la récupération des semestres</li>
      <li>EC=0xS → Erreur à la connexion au serveur</li>
      <li>EC=0xI → Mot de passe ou nom d'utilisateur incorrect</li>
      <li>EC=0xB → Authentification via SecureStore annulée (FaceID ou TouchID)</li>
      <li>EC=0xF → Connexion à des services indisponibles via le serveur de backup</li>
      <li>EC=0xT → Vous n'êtes pas connecté à Internet</li>
      <li>EC=0xR → Erreur à la récupération des ressources locales</li>
    </ul>`,
  ],
  ["Je me suis fait ban d'UniceNotes.", 'ratio + pleure'],
  ['Je veux supprimer mon compte ainsi que mes données.', 'Mon Compte > Supprimer mes données. Toutes les données sont stockées localement sur ton téléphone.'],
  ["Je veux aider à développer l'application.", html`Pull request ou issue sur le <a href="https://github.com/UniceApps/UniceNotes">repo GitHub</a>.`],
];

export function Support() {
  return html`<main className="wrap page prose">
    <h1>Support</h1>
    <p className="body-large">Cette application est développée et tenue par un étudiant. Je ne peux pas assurer qu'elle fonctionne 24/7, mais je fais de mon mieux pour qu'elle soit à jour et fonctionnelle le plus souvent possible :)</p>
    <p><a className="btn btn-contained" href="/bugform"><i className="mdi mdi-send"></i>Signaler un bug</a></p>
    <div className="faq">
      ${FAQ.map(([q, a]) => html`<details key=${q} className="card"><summary>${q}</summary><div className="body-medium">${a}</div></details>`)}
    </div>
    <h2>Contact</h2>
    <p>Tu peux signaler un bug via <a href="/bugform">le formulaire</a> ou par mail à l'adresse : app at metrixmedia.fr</p>
    <p className="body-small muted">© ${new Date().getFullYear()} - MetrixMedia</p>
  </main>`;
}

// redirige vers le bon store selon l'appareil
export function Get() {
  useEffect(() => {
    if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) location.replace(APP_STORE);
    else if (/Android/i.test(navigator.userAgent)) location.replace(PLAY_STORE);
  }, []);
  return html`<main className="wrap page get">
    <h1 className="display-small">Télécharger UniceNotes</h1>
    <div className="store-buttons">
      <a href=${APP_STORE}><img src="/assets/img/appstore.png" alt="App Store" /></a>
      <a href=${PLAY_STORE}><img src="/assets/img/googleplay.png" alt="Google Play" /></a>
    </div>
    <p className="body-medium">Sur ordi ? <${Link} to="/edt">Ouvre ton emploi du temps sur le web</${Link}>.</p>
  </main>`;
}
