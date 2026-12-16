import { currentProject, json, programs } from '../_lib/ade.js';

const normalize = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// GET /api/programs?q=… : 50 cursus max, tous les mots doivent apparaître
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (q.length < 2 || q.length > 64) return json({ error: 'recherche trop courte ou trop longue' }, 400);
  const project = await currentProject(env);
  const list = project && (await programs(env, project));
  if (!list) return json({ error: 'ADE injoignable' }, 502);
  const words = normalize(q).split(/\s+/).filter(Boolean);
  const results = list
    .filter((p) => {
      const text = normalize([p.name, p.father, p.faculty, p.code].join(' '));
      return words.every((w) => text.includes(w));
    })
    .slice(0, 50)
    .map(({ code, name, faculty }) => ({ code, name, faculty }));
  return json(results, 200, 3600);
}
