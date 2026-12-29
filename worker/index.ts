import handler from 'vinext/server/fetch-handler';
import { smallEdition } from '../lib/editions.js';
import { serveCapture } from './gallery.js';

export default {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    // Older links to a standalone MP4 remain valid. Look up exact paths only.
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname.startsWith('/screens/')) {
        const image = await serveCapture(request);
        if (image) return image;
      }
      const edition = smallEdition(url.pathname);
      if (edition)
        return new Response(null, {
          status: 307,
          headers: {
            Location: edition.url,
            'Referrer-Policy': 'no-referrer',
            'Cache-Control': 'no-store',
          },
        });
    }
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
