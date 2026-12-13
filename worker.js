import page from './index.html'

const response = (body, status, type = 'text/plain') => new Response(body, {
  status,
  headers: {
    'Content-Type': type + '; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"
  }
})

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/' && request.method === 'GET') {
      return response(page, 200, 'text/html')
    }
    if (url.pathname !== '/lista' || request.method !== 'POST') return response('', 404)
    if (request.headers.get('Origin') !== url.origin || !env.DIGEST || !env.LISTA) {
      return response('', 403)
    }
    const input = await request.text()
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    if (btoa(String.fromCharCode(...new Uint8Array(hash))) !== env.DIGEST) {
      return response('', 403)
    }
    return response(env.LISTA, 200)
  }
}
