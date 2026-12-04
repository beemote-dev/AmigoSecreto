export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/reveal') {
      const address = request.headers.get('CF-Connecting-IP');
      const visitor = address ? `ip:${address}` : null;

      return reveal(request, {
        drawJson: env.DRAW_JSON,
        visitor,
        countAttempt: (...args) => env.DB.prepare(countAttemptSql).bind(...args).first(),
      });
    }

    const asset = Object.hasOwn(assets, path) && assets[path];
    if (!asset) return new Response('Página não encontrada.', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    return new Response(request.method === 'HEAD' ? null : asset.body, {
      headers: {
        'Content-Type': asset.type,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    });
  },
};
