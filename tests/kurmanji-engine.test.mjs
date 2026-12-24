/* SPDX-License-Identifier: GPL-3.0-only */
/* Real bundled-engine regression: node tests/kurmanji-engine.test.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import createESpeak from '../vendor/espeak-ng/espeak-ng.js';

const module = await createESpeak();
const speaker = new module.eSpeakNGWorker();
const voices = speaker.list_voices();
assert.deepEqual(voices.map(voice => voice.identifier).sort(), ['gmw/en', 'ira/ku', 'trk/tr']);
for (const language of ['en', 'ku', 'tr']) assert.ok(voices.some(voice => voice.languages.some(item => item.name === language)));
assert.equal(speaker.get_samplerate(), 22050);
const variantFile = '/usr/share/espeak-ng-data/voices/!v/m3';
const variant = module.FS.readFile(variantFile, {encoding: 'utf8'});
assert.match(variant, /^name male3$/m);
assert.match(variant, /^gender male$/m);
assert.match(variant, /^formant /m, 'The actual male variant includes its own formant settings.');

// Watch real filesystem access: success codes alone cannot prove a missing
// eSpeak variant loaded, because the upstream API can still return zero.
const opened = [];
const originalOpen = module.FS.open;
module.FS.open = function (path, ...args) { opened.push(path); return originalOpen.call(this, path, ...args); };
function selectMale(language) {
  const name = {kmr: 'ku', en: 'en', tr: 'tr'}[language];
  opened.length = 0;
  assert.equal(speaker.set_voice(name + '+m3', null), 0);
  assert.ok(opened.includes(variantFile), language + ': selection must actually open the male3 variant.');
  const languageFile = {kmr: 'ira/ku', en: 'gmw/en', tr: 'trk/tr'}[language];
  assert.ok(opened.includes('/usr/share/espeak-ng-data/lang/' + languageFile));
}

const dataLocation = module.locateFile('espeak-ng.data', '/unrelated/');
assert.ok(dataLocation.endsWith('/vendor/espeak-ng/espeak-ng.data'), 'Packed data resolves beside its imported loader.');
assert.ok(!dataLocation.includes('/unrelated/'));

function render(text, rate, language) {
  selectMale(language);
  speaker.set_rate(Math.round(175 * rate));
  let length = 0;
  let peak = 0;
  speaker.synthesize(text, audio => {
    assert.ok(audio instanceof Int16Array);
    length += audio.length;
    for (const sample of audio) peak = Math.max(peak, Math.abs(sample));
    return false;
  });
  const seconds = length / speaker.get_samplerate();
  assert.ok(peak > 0 && peak <= 32768, 'Synthesis must produce nonzero signed PCM.');
  assert.ok(seconds > 0.15 && seconds < 60, 'A short passage has a bounded, plausible duration.');
  return {length, seconds};
}

const passages = [
  {language: 'en', text: 'The complete scientific article explains the evidence and its limits.', rate: 0.75},
  {language: 'tr', text: 'Türkçe makalenin bütün metni, çığ ve ışık sözcükleriyle 2026 yılında okunur.', rate: 0.95},
  {language: 'kmr', text: 'Çavkanî û şirove bi dengê Kurmancî di sala 2026 de tên xwendin.', rate: 1.25}
];
for (const {text, rate, language} of passages) render(text, rate, language);
for (const {text, language} of passages) {
  assert.ok(render(text, 0.75, language).seconds > render(text, 1.25, language).seconds,
    language + ': a higher reading speed must shorten the same male-voice passage.');
}

// Execute the production worker handler with the real engine and packed data.
// A file-backed fetch adapter replaces only browser file transport in this Node test.
const workerURL = new URL('../js/kurmanji-reader-worker.js', import.meta.url);
const workerSource = await readFile(workerURL, 'utf8');
assert.match(workerSource, /^import createESpeak from '\.\.\/vendor\/espeak-ng\/espeak-ng\.js\?v=20261224-1';/m);
const handlerSource = workerSource.replace(/^import createESpeak.*;$/m, '').replaceAll('import.meta.url', 'workerURL');
const results = [];
const errors = [];
const workerOpened = [];
let complete;
const completed = new Promise(resolve => { complete = resolve; });
let fetched = 0;
async function fetchPackedData(url, options) {
  fetched += 1;
  assert.equal(url.searchParams.get('v'), '20261224-1');
  assert.equal(url.pathname, new URL('../vendor/espeak-ng/espeak-ng.data', import.meta.url).pathname);
  assert.equal(options.credentials, 'same-origin');
  const bytes = await readFile(url);
  return {ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)};
}
async function instrumentedFactory(options) {
  assert.equal(typeof options.getPreloadedPackage, 'function');
  const engine = await createESpeak(options);
  const open = engine.FS.open;
  engine.FS.open = function (path, ...args) { workerOpened.push(path); return open.call(this, path, ...args); };
  return engine;
}
const workerSelf = {
  postMessage(message, transfers) {
    if (message.error) { errors.push(message); return; }
    assert.equal(transfers.length, 1);
    assert.equal(transfers[0], message.samples.buffer);
    const received = structuredClone(message, {transfer: transfers});
    assert.equal(message.samples.byteLength, 0, 'Sending audio transfers ownership.');
    assert.ok(received.samples instanceof Float32Array);
    assert.equal(received.sampleRate, 22050);
    assert.ok(received.samples.length > 22050 / 6 && received.samples.length < 22050 * 60);
    assert.ok(received.samples.some(sample => sample !== 0));
    assert.ok(received.samples.every(sample => Number.isFinite(sample) && sample >= -1 && sample <= 1));
    results.push(received);
    if (results.length === 4) complete();
  }
};
new Function('createESpeak', 'self', 'fetch', 'workerURL', handlerSource)(instrumentedFactory, workerSelf, fetchPackedData, workerURL.href);
for (let index = 0; index < passages.length; index++) workerSelf.onmessage({data: {id: 31 + index, ...passages[index]}});
// Older callers omit language; Kurdish remains the backwards-compatible default.
workerSelf.onmessage({data: {id: 34, text: passages[2].text, rate: 0.95}});
let timeout;
try {
  await Promise.race([completed, new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error('Real worker synthesis timed out: ' + JSON.stringify(errors))), 30000);
  })]);
} finally { clearTimeout(timeout); }
assert.deepEqual(results.map(result => result.id), [31, 32, 33, 34]);
assert.equal(fetched, 1, 'The cached worker engine fetches one versioned data package.');
assert.ok(workerOpened.filter(path => path === variantFile).length >= 4, 'Every worker language request loads the male3 variant.');
for (const id of ['gmw/en', 'trk/tr', 'ira/ku']) assert.ok(workerOpened.includes('/usr/share/espeak-ng-data/lang/' + id));
workerSelf.onmessage({data: {id: 99, text: 'Unsupported language', rate: 1, language: 'de'}});
assert.equal(errors.length, 1);
assert.equal(errors[0].id, 99);
console.log('Male site engine: EN/TR/Kurmancî languages, actual m3 variant loading, speed changes, versioned data and queued transferable PCM passed.');
