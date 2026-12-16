import { currentProject, failure, json, programs, type Env } from '../_lib/ade.ts';

const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// GET /api/programs?q=… : 50 cursus max, tous les mots doivent apparaître
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (q.length < 2 || q.length > 64) return json({ error: 'recherche trop courte ou trop longue' }, 400);
  try {
    const list = await programs(env, await currentProject(env));
    const words = normalize(q).split(/\s+/).filter(Boolean);
    const results = list
      .filter((p) => {
        const text = normalize([p.name, p.father, p.faculty, p.code].join(' '));
        return words.every((w) => text.includes(w));
      })
      .slice(0, 50)
      .map(({ code, name, faculty }) => ({ code, name, faculty }));
    return json(results, 200, 3600);
  } catch (error) {
    return failure(error);
  }
};
