/*
 * Darul Safar: the offline page, version 1.
 *
 * It does one thing. When a page of the website cannot be fetched because there is no internet, it shows the small offline page.
 * - It stores one file: /offline (the logo is inside it).
 * - Pages always come from the network. A stored page is never shown while the network answers, so nobody can be stuck on an old version.
 * - It touches only the pages named below. Everything else (/card/..., /api/..., /map, pictures, scripts, requests of the page) goes past it.
 * - The stored page is fetched again once a week.
 *
 * To switch it off for everybody, replace this whole file by these three lines and publish:
 *   self.addEventListener('install', () => self.skipWaiting());
 *   self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.map((one) => caches.delete(one)))).then(() => self.registration.unregister())));
 *   // no fetch listener
 */
const BOX = 'ds-offline-1'; // a new number throws the old copy away
const PAGE = '/offline';
const PAGES = ['/', '/ticketing', '/visas', '/visa', '/pilgrimage', '/tools', '/privacy'];
const WEEK = 7 * 24 * 60 * 60 * 1000;

async function store() {
  const answer = await fetch(PAGE, { cache: 'no-store' });
  if (!answer.ok) throw new Error('offline page: ' + answer.status);
  const headers = new Headers(answer.headers);
  headers.set('x-stored', String(Date.now()));
  headers.delete('content-encoding');
  headers.delete('content-length');
  const box = await caches.open(BOX);
  await box.put(PAGE, new Response(await answer.text(), { headers }));
}

async function kept() {
  return (await caches.open(BOX)).match(PAGE);
}

async function refresh() {
  const copy = await kept();
  if (!copy || Date.now() - Number(copy.headers.get('x-stored')) > WEEK) await store();
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(store());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name.startsWith('ds-offline-') && name !== BOX) await caches.delete(name);
      // The page is asked for at once, while this file is still starting. So it costs no time.
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !PAGES.includes(url.pathname.replace(/\/+$/, '') || '/')) return;
  event.respondWith(
    (async () => {
      try {
        const answer = (await event.preloadResponse) || (await fetch(request));
        event.waitUntil(refresh().catch(() => undefined));
        return answer;
      } catch (reason) {
        const page = await kept();
        if (page) return page;
        throw reason;
      }
    })(),
  );
});
