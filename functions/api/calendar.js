import { calendar, currentProject, isValidCode, json } from '../_lib/ade.js';

// GET /api/calendar?code=… : cours de l'année du cursus
export async function onRequestGet({ request, env }) {
  const code = new URL(request.url).searchParams.get('code');
  if (!isValidCode(code)) return json({ error: 'code invalide' }, 400);
  const project = await currentProject(env);
  const events = project && (await calendar(project, code));
  if (!events) return json({ error: 'ADE injoignable' }, 502);
  return json(events, 200, 300);
}
