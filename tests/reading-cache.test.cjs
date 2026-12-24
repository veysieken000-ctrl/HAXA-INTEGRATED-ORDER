/* Versioned speech packages must remain usable after a connection drops. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const handlers = new Map();
const stores = new Map();
let offline = false;
let requests = 0;
const scope = 'https://example.test/site/';
async function network(request) {
  requests += 1;
  if (offline) throw new Error('Offline');
  return new Response('published:' + request.url);
}
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name);
    return {
      async match(request) { const response = entries.get(request.url); return response && response.clone(); },
      async put(request, response) { entries.set(request.url, response); },
      async addAll(list) { for (const request of list) entries.set(request.url, await network(request)); }
    };
  },
  async keys() { return Array.from(stores.keys()); },
  async delete(name) { return stores.delete(name); }
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'service-worker.js'), 'utf8'), {
  URL, Request, Response, caches, fetch: network,
  self: {location: new URL(scope + 'service-worker.js'), clients: {async claim() {}}, async skipWaiting() {}, addEventListener(name, callback) { handlers.set(name, callback); }}
});
function read(relative) {
  let response;
  handlers.get('fetch')({request: new Request(new URL(relative, scope)), respondWith(value) { response = value; }});
  return response;
}
async function main() {
  let installed;
  handlers.get('install')({waitUntil(value) { installed = value; }});
  await installed;
  const seeded = requests;
  offline = true;
  for (const file of ['js/read-aloud.js', 'css/read-aloud.css']) {
    const url = file + '?v=20261224-1';
    assert.equal(await (await read(url)).text(), 'published:' + scope + url, 'Installing the reader must seed the actual versioned URLs.');
  }
  assert.equal(requests, seeded);
  offline = false;
  const files = ['js/kurmanji-reader.js', 'js/kurmanji-reader-worker.js',
    'vendor/espeak-ng/espeak-ng.js', 'vendor/espeak-ng/espeak-ng.data'];
  for (const file of files) {
    const url = file + '?v=20261224-1';
    assert.equal(await (await read(url)).text(), 'published:' + scope + url);
  }
  const fetched = requests;
  offline = true;
  for (const file of files) {
    const url = file + '?v=20261224-1';
    assert.equal(await (await read(url)).text(), 'published:' + scope + url, 'The entire male voice loader chain must remain cached offline.');
  }
  assert.equal(requests, fetched, 'Previously cached speech must not depend on the network.');
  assert.equal(read('vendor/espeak-ng/espeak-ng.data?v=old'), undefined, 'A different version must not receive the current speech package.');
  assert.equal(read('vendor/espeak-ng/espeak-ng.data?v=20261224-1&private=value'), undefined);
  assert.equal(read('unlisted.js?v=20261224-1'), undefined);
  assert.equal(read('https://other.test/js/read-aloud.js?v=20261224-1'), undefined);
  stores.set('zanistarast-ai-native-model-article-reader-20261223-v4', new Map());
  stores.set('unrelated-app', new Map());
  let activated;
  handlers.get('activate')({waitUntil(value) { activated = value; }});
  await activated;
  assert.ok(stores.has('zanistarast-ai-native-model-article-reader-20261224-v1'));
  assert.ok(!stores.has('zanistarast-ai-native-model-article-reader-20261223-v4'));
  assert.ok(stores.has('unrelated-app'));
  console.log('PASS: versioned reader precache and speech loader chain survive offline; old and unrelated queries stay isolated.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
