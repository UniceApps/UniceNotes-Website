import { calendar, currentProject, failure, isValidCode, json, type Env } from '../_lib/ade.ts';

// GET /api/calendar?code=… : cours de l'année du cursus
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const code = new URL(request.url).searchParams.get('code');
  if (!isValidCode(code)) return json({ error: 'code invalide' }, 400);
  try {
    return json(await calendar(await currentProject(env), code), 200, 300);
  } catch (error) {
    return failure(error);
  }
};
