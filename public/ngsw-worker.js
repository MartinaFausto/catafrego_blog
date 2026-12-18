/**
 * Service worker di smontaggio.
 *
 * Il sito non usa più il service worker di Angular, ma chi l'aveva già installato
 * nel browser continuerebbe a vedere la copia salvata. Questo file prende il suo
 * posto alla visita successiva: cancella la copia salvata, si disinstalla e
 * ricarica le schede aperte, che così mostrano subito la versione online.
 *
 * Basato su @angular/service-worker/safety-worker.js. Da tenere online per
 * qualche mese, finché i vecchi visitatori non sono ripassati dal sito.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();

    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.filter((name) => /^ngsw:/.test(name)).map((name) => caches.delete(name)));

    // Prima si ricaricano le schede (serve essere ancora registrati), poi ci si disinstalla.
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(windows.map((client) => client.navigate(client.url).catch(() => undefined)));

    await self.registration.unregister();
  })());
});
