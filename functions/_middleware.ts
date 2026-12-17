// /edt/XXX est servi par /edt : la bannière safari doit ouvrir l'adresse réelle
export const onRequest: PagesFunction = async ({ request, next }) => {
  const response = await next();
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/edt/') || !response.headers.get('content-type')?.includes('text/html')) return response;
  return new HTMLRewriter()
    .on('meta[name="apple-itunes-app"]', {
      element(meta) {
        meta.setAttribute('content', `app-id=1668992337, app-argument=${url.origin}${url.pathname}`);
      },
    })
    .transform(response);
};
