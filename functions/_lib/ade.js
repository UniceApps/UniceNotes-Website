// accès ADE côté serveur : le jeton (secret ADE_TOKEN) ne quitte jamais cloudflare
const ADE_URL = 'https://edtweb.univ-cotedazur.fr';
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;
const DAY = 24 * 60 * 60;

export const isValidCode = (code) => typeof code === 'string' && CODE_PATTERN.test(code);

export function json(data, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${maxAge}` },
  });
}

// cache cloudflare : ADE n'est appelé qu'une fois par clé et par durée, quel que soit le nombre de requêtes
export async function cached(key, ttl, compute) {
  const cache = caches.default;
  const request = new Request(`https://cache.unicenotes/${key}`);
  const hit = await cache.match(request);
  if (hit) return hit.json();
  const value = await compute();
  if (value != null) {
    await cache.put(request, new Response(JSON.stringify(value), { headers: { 'cache-control': `max-age=${ttl}` } }));
  }
  return value;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (v) =>
  v.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) =>
    e[0] !== '#' ? (ENTITIES[e.toLowerCase()] ?? m) : String.fromCodePoint(parseInt(e.slice(e[1] === 'x' ? 2 : 1), e[1] === 'x' ? 16 : 10)),
  );
const attributes = (source) => Object.fromEntries(Array.from(source.matchAll(/([\w:.-]+)="([^"]*)"/g), ([, k, v]) => [k, decode(v)]));

async function withSession(env, fn) {
  const res = await fetch(`${ADE_URL}/jsp/webapi?function=connect`, { headers: { Authorization: `Basic ${env.ADE_TOKEN}` } });
  const sessionId = res.ok ? (await res.text()).match(/<session id="(.*?)"\s*\/>/)?.[1] : null;
  if (!sessionId) return null;
  const call = async (params) => {
    const query = new URLSearchParams({ ...params, sessionId });
    const r = await fetch(`${ADE_URL}/jsp/webapi?${query}`);
    if (!r.ok) throw new Error(`ADE ${r.status}`);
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
export function currentProject(env) {
  const year = academicYear();
  return cached(`project-${year}`, DAY, () =>
    withSession(env, async (call) => {
      const xml = await call({ function: 'getProjects', detail: '2' });
      const projects = Array.from(xml.matchAll(/<project\s+id="(\d+)"\s+name="([^"]*)"/g), ([, id, name]) => ({ id, name }));
      const project = projects.find((p) => p.name.includes(`${year}-${year + 1}`) && /prod/i.test(p.name));
      return project ? { id: project.id, year } : null;
    }),
  );
}

export function programs(env, project) {
  return cached(`programs-${project.id}`, DAY, () =>
    withSession(env, async (call) => {
      const set = await call({ function: 'setProject', projectId: project.id });
      if (!set.includes('<setProject')) return null;
      const xml = await call({ function: 'getResources', category: 'trainee', type: 'VET', detail: '11' });
      const list = [];
      for (const [, source] of xml.matchAll(/<trainee\b((?:"[^"]*"|[^>"])*)>/g)) {
        const { code, name, fatherName, path } = attributes(source);
        if (!name?.trim() || !isValidCode(code)) continue;
        const suffix = `${fatherName}.`;
        const faculty = path?.endsWith(suffix) ? path.slice(0, -suffix.length).replace(/\.$/, '').replace(/\.(?=\S)/g, ' › ').trim() : '';
        list.push({ code, name: name.trim(), faculty: faculty || undefined, father: fatherName });
      }
      return list.length ? list : null;
    }),
  );
}

// ics -> [{title, room, notes, start, end}]
export function parseIcs(ics) {
  const lines = ics.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const unescape = (v) => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  const date = (v) => {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(v);
    if (!m) return null;
    const [, y, mo, d, h = '00', mi = '00', s = '00'] = m;
    return new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`).toISOString();
  };
  const events = [];
  let event = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') event = {};
    else if (line === 'END:VEVENT') {
      if (event?.start && event.end) events.push(event);
      event = null;
    } else if (event) {
      const i = line.indexOf(':');
      const key = line.slice(0, i).split(';')[0];
      const value = line.slice(i + 1);
      if (key === 'SUMMARY') event.title = unescape(value);
      else if (key === 'LOCATION') event.room = unescape(value);
      else if (key === 'DESCRIPTION') event.notes = unescape(value).replace(/\(Exporté le.*\)$/s, '').trim();
      else if (key === 'DTSTART') event.start = date(value);
      else if (key === 'DTEND') event.end = date(value);
    }
  }
  return events.sort((a, b) => a.start.localeCompare(b.start));
}

export async function calendar(project, code) {
  const url =
    `${ADE_URL}/jsp/custom/modules/plannings/anonymous_cal.jsp?calType=ical` +
    `&code=${encodeURIComponent(code)}&projectId=${project.id}` +
    `&firstDate=${project.year}-09-01&lastDate=${project.year + 1}-08-31`;
  return cached(`calendar-${project.id}-${code}`, 15 * 60, async () => {
    const res = await fetch(url);
    const text = res.ok ? await res.text() : '';
    return text.includes('BEGIN:VCALENDAR') ? parseIcs(text) : null;
  });
}
