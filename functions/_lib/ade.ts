// accès ADE côté serveur : le jeton (secret ADE_TOKEN) ne quitte jamais cloudflare
const ADE_URL = 'https://edtweb.univ-cotedazur.fr';
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;
const DAY = 24 * 60 * 60;

export interface Env {
  ADE_TOKEN?: string;
}

export interface Project {
  id: string;
  year: number;
}

export interface Program {
  code: string;
  name: string;
  faculty?: string;
  father?: string;
}

export interface CourseEvent {
  title: string;
  room: string;
  notes: string;
  start: string;
  end: string;
}

// erreur montrée telle quelle au client
export class AdeError extends Error {}

export const isValidCode = (code: unknown): code is string => typeof code === 'string' && CODE_PATTERN.test(code);

export function json(data: unknown, status = 200, maxAge = 0): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${maxAge}` },
  });
}

// 503 et pas 502 : cloudflare remplace les 502 par sa page « Bad gateway »
export function failure(error: unknown): Response {
  const message = error instanceof AdeError ? error.message : 'ADE injoignable';
  return json({ error: message }, 503);
}

// cache cloudflare : ADE n'est appelé qu'une fois par clé et par durée, quel que soit le nombre de requêtes
async function cached<T>(key: string, ttl: number, compute: () => Promise<T>): Promise<T> {
  const cache = caches.default;
  const request = new Request(`https://cache.unicenotes/${key}`);
  const hit = await cache.match(request);
  if (hit) return hit.json<T>();
  const value = await compute();
  await cache.put(request, new Response(JSON.stringify(value), { headers: { 'cache-control': `max-age=${ttl}` } }));
  return value;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (v: string) =>
  v.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e: string) => {
    if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? m;
    const hex = e[1] === 'x' || e[1] === 'X';
    return String.fromCodePoint(parseInt(e.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
const attributes = (source: string): Record<string, string | undefined> =>
  Object.fromEntries(Array.from(source.matchAll(/([\w:.-]+)="([^"]*)"/g), ([, k, v]) => [k, decode(v)]));

type Call = (params: Record<string, string>) => Promise<string>;

async function withSession<T>(env: Env, fn: (call: Call) => Promise<T>): Promise<T> {
  if (!env.ADE_TOKEN) throw new AdeError('secret ADE_TOKEN manquant sur Cloudflare');
  const res = await fetch(`${ADE_URL}/jsp/webapi?function=connect`, { headers: { Authorization: `Basic ${env.ADE_TOKEN}` } });
  if (!res.ok) throw new AdeError(`connexion ADE refusée (HTTP ${res.status})`);
  const sessionId = (await res.text()).match(/<session id="(.*?)"\s*\/>/)?.[1];
  if (!sessionId) throw new AdeError('connexion ADE refusée (jeton invalide ?)');

  const call: Call = async (params) => {
    const r = await fetch(`${ADE_URL}/jsp/webapi?${new URLSearchParams({ ...params, sessionId })}`);
    if (!r.ok) throw new AdeError(`ADE a répondu HTTP ${r.status}`);
    return r.text();
  };
  try {
    return await fn(call);
  } finally {
    call({ function: 'disconnect' }).catch(() => {});
  }
}

const academicYear = (d = new Date()) => (d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1);

// projet "AAAA-AAAA PROD" de l'année en cours
export function currentProject(env: Env): Promise<Project> {
  const year = academicYear();
  return cached(`project-${year}`, DAY, () =>
    withSession(env, async (call) => {
      const xml = await call({ function: 'getProjects', detail: '2' });
      const projects = Array.from(xml.matchAll(/<project\s+id="(\d+)"\s+name="([^"]*)"/g), ([, id, name]) => ({ id, name }));
      const project = projects.find((p) => p.name.includes(`${year}-${year + 1}`) && /prod/i.test(p.name));
      if (!project) throw new AdeError(`pas de projet ADE ${year}-${year + 1}`);
      return { id: project.id, year };
    }),
  );
}

export function programs(env: Env, project: Project): Promise<Program[]> {
  return cached(`programs-${project.id}`, DAY, () =>
    withSession(env, async (call) => {
      const set = await call({ function: 'setProject', projectId: project.id });
      if (!set.includes('<setProject')) throw new AdeError('projet ADE introuvable');
      const xml = await call({ function: 'getResources', category: 'trainee', type: 'VET', detail: '11' });
      const list: Program[] = [];
      for (const [, source] of xml.matchAll(/<trainee\b((?:"[^"]*"|[^>"])*)>/g)) {
        const { code, name, fatherName, path } = attributes(source);
        if (!name?.trim() || !isValidCode(code)) continue;
        const suffix = `${fatherName}.`;
        const faculty = path?.endsWith(suffix)
          ? path.slice(0, -suffix.length).replace(/\.$/, '').replace(/\.(?=\S)/g, ' › ').trim()
          : '';
        list.push({ code, name: name.trim(), faculty: faculty || undefined, father: fatherName });
      }
      if (list.length === 0) throw new AdeError('aucun cursus renvoyé par ADE');
      return list;
    }),
  );
}

const unescapeIcs = (v: string) => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();

function icsDate(v: string): string | undefined {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2}))?/.exec(v);
  if (!m) return undefined;
  const [, y, mo, d, h = '00', mi = '00', s = '00'] = m;
  return new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`).toISOString();
}

export function parseIcs(ics: string): CourseEvent[] {
  const lines = ics.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const events: CourseEvent[] = [];
  let event: Partial<CourseEvent> | null = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') event = {};
    else if (line === 'END:VEVENT') {
      if (event?.start && event.end) events.push({ title: '', room: '', notes: '', ...event } as CourseEvent);
      event = null;
    } else if (event) {
      const i = line.indexOf(':');
      const key = line.slice(0, i).split(';')[0];
      const value = line.slice(i + 1);
      if (key === 'SUMMARY') event.title = unescapeIcs(value);
      else if (key === 'LOCATION') event.room = unescapeIcs(value);
      else if (key === 'DESCRIPTION') event.notes = unescapeIcs(value).replace(/\(Exporté le.*\)$/s, '').trim();
      else if (key === 'DTSTART') event.start = icsDate(value);
      else if (key === 'DTEND') event.end = icsDate(value);
    }
  }
  return events.sort((a, b) => a.start.localeCompare(b.start));
}

export function calendar(project: Project, code: string): Promise<CourseEvent[]> {
  const url =
    `${ADE_URL}/jsp/custom/modules/plannings/anonymous_cal.jsp?calType=ical` +
    `&code=${encodeURIComponent(code)}&projectId=${project.id}` +
    `&firstDate=${project.year}-09-01&lastDate=${project.year + 1}-08-31`;
  return cached(`calendar-${project.id}-${code}`, 15 * 60, async () => {
    const res = await fetch(url);
    if (!res.ok) throw new AdeError(`ADE a répondu HTTP ${res.status}`);
    const text = await res.text();
    if (!text.includes('BEGIN:VCALENDAR')) throw new AdeError("ADE n'a pas renvoyé de calendrier");
    return parseIcs(text);
  });
}
