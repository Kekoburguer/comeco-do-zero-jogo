// Deixa o jogo instalável como app (PWA) e funcionando mesmo com internet ruim (o modo online precisa de internet).
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
