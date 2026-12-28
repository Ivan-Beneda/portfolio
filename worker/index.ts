import handler from 'vinext/server/fetch-handler';

export default {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    // Static assets take priority over the Worker. Only a build with identical
    // Godot binaries omits this URL from the asset table.
    if (
      url.pathname === '/play/snowline-47/engine.bin' &&
      (request.method === 'GET' || request.method === 'HEAD')
    ) {
      return new Response(null, {
        status: 307,
        headers: { Location: '/play/priehrada/engine.bin', 'Cache-Control': 'no-store' },
      });
    }
    const headers = new Headers(request.headers);
    headers.set(
      'x-portfolio-language',
      url.searchParams.get('lang') === 'en' ? 'en' : 'sk',
    );
    return handler.fetch(new Request(request, { headers }), env, ctx);
  },
};
