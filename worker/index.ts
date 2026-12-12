import handler from 'vinext/server/fetch-handler';

export default {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const headers = new Headers(request.headers);
    headers.set(
      'x-portfolio-language',
      new URL(request.url).searchParams.get('lang') === 'en' ? 'en' : 'sk',
    );
    return handler.fetch(new Request(request, { headers }), env, ctx);
  },
};
