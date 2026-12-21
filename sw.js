// Guarda os arquivos do jogo no aparelho pra abrir rápido e funcionar como app.
// Sempre tenta a versão nova primeiro; se estiver sem internet, usa a guardada.
const VERSAO = '2026-12-21T22:17';
const CACHE = 'cdz3d-' + VERSAO;
const ARQUIVOS = ['./', 'index.html', 'css/estilo.css', 'js/config.js', 'js/sala.js', 'js/jogo.js', 'js/app.js',
  'vendor/three.min.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('/saude')) return;                       // servidor de salas: nunca do cache
  const mesmoSite = url.origin === location.origin;
  const fonte = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mesmoSite && !fonte) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
