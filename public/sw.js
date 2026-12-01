const C = 'volei-v8';
const PRE = ['/', '/manifest.webmanifest', '/fonts/anton-latin-400-normal.woff2', '/fonts/barlow-condensed-latin-500-normal.woff2',
  '/fonts/barlow-condensed-latin-700-normal.woff2', '/icon-192.png', '/icon-512.png', '/favicon-32.png'];
const OPC = ['/data/jogos.json', '/data/classificacao.json', '/data/resultados.json']; // opcionais: não impedem a instalação

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(async c => { await c.addAll(PRE.map(u => new Request(u, { cache: 'reload' }))); await Promise.all(OPC.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))); }));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Arquivos do app: responde do cache na hora e atualiza em segundo plano (abre rápido mesmo com rede ruim).
// /api/ não passa pelo service worker: o app mostra os últimos dados guardados e atualiza em seguida.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    e.waitUntil(rede.catch(() => {}));
    return hit || rede;
  }));
});

self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || 'Meu Vôlei', { body: d.body, icon: '/icon-192.png', badge: '/icon-192.png', tag: d.tag, data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : clients.openWindow(e.notification.data?.url || '/')));
});
