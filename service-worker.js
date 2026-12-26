/* Public static files only. HTML and model data prefer the current published version. */
const CACHE_PREFIX = 'zanistarast-ai-native-model-';
const CACHE_NAME = CACHE_PREFIX + 'article-watch-links-20261226-v1';
const CORE_ASSETS = [
  './ARTICLE-VIDEO-LINKS.json', './css/article-video-links.css',
  './js/read-aloud.js?v=20261224-2', './css/read-aloud.css?v=20261224-2', './css/article-reading.css',
  './makaleler.html', './zanistarast.html', './newroza-kawa.html', './hebun.html', './zanabun.html', './ontology-rasterast.html', './rabun.html', './mabun.html', './zaman.html', './ahlak.html', './publication-catalog.json', './PUBLICATION-NAVIGATION-LOCK.json', './css/publication-catalog.css',
  './publications/H03/v13-r01/tr.html', './publications/H03/v13-r01/en.html', './publications/H03/v13-r01/ku.html', './ZANABUN-CONTEXT.json', './docs/ZANABUN_IKINCI_BILEN_VE_RASTERAST_2026-12-12.md',
  './publications/ANA-SENTEZ-01/index.html',
  './', './index.html', './paper.html', './graph.html', './speech.html',
  './current-publication.html', './publications/H01/v13/index.html', './publications/H01/v13/en.html', './publications/H01/v13/ku.html', './CURRENT.json', './AUTHORSHIP.json', './repositories.html', './announcements.html', './css/style.css',
  './components/navbar.html', './components/load-navbar.js', './css/publication-disclosures.css', './js/translations.js', './js/tags.js',
  './js/zanistarast-formal-client.js', './css/evrenin-sistemi.css',
  './js/evrenin-sistemi.js', './graph/evrenin-sistemi.json',
  './graph/evrenin-sistemi.svg', './docs/evrenin-sistemi.md',
  './docs/evrenin-sistemi-v04.pdf', './ai-discovery.json', './HEBUN-CONTEXT.json', './docs/HEBUN_ONTOLOJI_GUNCEL_2026-12-12.md'
];
const LAZY_READING_ASSETS = ['./js/kurmanji-reader.js', './js/kurmanji-reader-worker.js', './vendor/espeak-ng/espeak-ng.js', './vendor/espeak-ng/espeak-ng.data'];
const versionedReadingPaths = new Set(LAZY_READING_ASSETS.concat(['./js/read-aloud.js', './css/read-aloud.css']).map(path => new URL(path, self.location).pathname));
const staticPaths = new Set(CORE_ASSETS.concat(LAZY_READING_ASSETS).map(path => new URL(path, self.location).pathname));
const scopePath = new URL('./', self.location).pathname;

self.addEventListener('install', event => {
  const requests = CORE_ASSETS.map(path => new Request(new URL(path, self.location), {cache:'reload'}));
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(requests)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key === 'zanistarast-core-v1' || (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const versionedReading = versionedReadingPaths.has(url.pathname) && url.search === '?v=20261224-2';
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(scopePath) || url.search && !versionedReading) return;
  const publicNavigation = request.mode === 'navigate' && (url.pathname.endsWith('.html') || url.pathname === scopePath);
  if (!staticPaths.has(url.pathname) && !publicNavigation) return;
  const fresh = publicNavigation || url.pathname.endsWith('.json') || url.pathname.endsWith('/navbar.html');
  event.respondWith(caches.open(CACHE_NAME).then(async cache => {
    const network = async () => {
      const response = await fetch(request, {cache:'no-cache'});
      if (!response.ok) throw new Error('Static file unavailable');
      await cache.put(request, response.clone());
      return response;
    };
    if (fresh) {
      try { return await network(); }
      catch { return await cache.match(request) || new Response('Çevrimdışı kopya bulunamadı.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}}); }
    }
    return await cache.match(request) || network();
  }));
});


