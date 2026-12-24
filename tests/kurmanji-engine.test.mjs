/* SPDX-License-Identifier: GPL-3.0-only */
/* Real bundled-engine regression: node tests/kurmanji-engine.test.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import createESpeak from '../vendor/espeak-ng/espeak-ng.js';

const module = await createESpeak();
const speaker = new module.eSpeakNGWorker();
const voices = speaker.list_voices();
assert.equal(voices.length, 1, 'Only the bundled Kurdish voice should be installed.');
assert.equal(voices[0].name, 'Kurdish');
assert.equal(voices[0].identifier, 'ira/ku');
assert.ok(voices[0].languages.some(language => language.name === 'ku'));
assert.equal(speaker.set_voice('Kurdish', 'ku'), 0);
assert.equal(speaker.get_samplerate(), 22050);
speaker.set_pitch(50);
speaker.set_volume(100);

const dataLocation = module.locateFile('espeak-ng.data', '/unrelated/');
assert.ok(dataLocation.endsWith('/vendor/espeak-ng/espeak-ng.data'), 'Packed data must resolve beside its imported loader.');
assert.ok(!dataLocation.includes('/unrelated/'));

function render(text, rate) {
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
  assert.ok(seconds > 0.15 && seconds < 60, 'A short passage must have a bounded, plausible duration.');
  return {length, seconds};
}

const samples = [
  ['Zanistarast hebûn û zanînê bi hev ve girê dide.', 0.75],
  ['Çavkanî û şirove bi dengê Kurmancî tên xwendin.', 0.95],
  ['Di sala 2026 de 4 ji 12 beşan hatin xwendin.', 1.25]
];
for (const [text, rate] of samples) render(text, rate);
const speedPhrase = 'Hebûn û zanîn di vê gotarê de bi hev ve tên girêdan.';
assert.ok(render(speedPhrase, 0.75).seconds > render(speedPhrase, 1.25).seconds, 'A higher reading speed must shorten the same passage.');

// Exercise the production worker handler with its real engine. The small self shim
// uses structuredClone transfer to check that Float32 PCM buffers are transferable.
const workerSource = await readFile(new URL('../js/kurmanji-reader-worker.js', import.meta.url), 'utf8');
assert.match(workerSource, /^import createESpeak from '\.\.\/vendor\/espeak-ng\/espeak-ng\.js\?v=20261224-2';/m);
const handlerSource = workerSource.replace(/^import createESpeak.*;$/m, '').replaceAll('import.meta.url', 'workerURL');
const workerURL = new URL('https://example.test/site/js/kurmanji-reader-worker.js?v=20261224-2');
const packedData = await readFile(new URL('../vendor/espeak-ng/espeak-ng.data', import.meta.url));
let dataFetches = 0;
async function fetchPackedData(input, options) {
  const url = new URL(input);
  assert.equal(url.origin, workerURL.origin, 'Speech data must stay on the worker origin.');
  assert.equal(url.pathname, '/site/vendor/espeak-ng/espeak-ng.data');
  assert.equal(url.search, '?v=20261224-2', 'The production worker must fetch the rollback data version.');
  assert.equal(options.credentials, 'same-origin');
  dataFetches += 1;
  return {ok: true, async arrayBuffer() {
    return packedData.buffer.slice(packedData.byteOffset, packedData.byteOffset + packedData.byteLength);
  }};
}
const results = [];
let complete;
const completed = new Promise(resolve => { complete = resolve; });
const workerSelf = {
  postMessage(message, transfers) {
    if (message.error) throw new Error(message.error);
    assert.equal(transfers.length, 1);
    assert.equal(transfers[0], message.samples.buffer);
    const received = structuredClone(message, {transfer: transfers});
    assert.equal(message.samples.byteLength, 0, 'Sending audio should transfer ownership.');
    assert.ok(received.samples instanceof Float32Array);
    assert.equal(received.sampleRate, 22050);
    assert.ok(received.samples.length > 22050 / 6 && received.samples.length < 22050 * 60);
    assert.ok(received.samples.some(sample => sample !== 0));
    assert.ok(received.samples.every(sample => Number.isFinite(sample) && sample >= -1 && sample <= 1));
    results.push(received);
    if (results.length === 2) complete();
  }
};
new Function('createESpeak', 'self', 'fetch', 'workerURL', handlerSource)(createESpeak, workerSelf, fetchPackedData, workerURL);
workerSelf.onmessage({data: {id: 31, text: samples[1][0], rate: 0.75}});
workerSelf.onmessage({data: {id: 32, text: samples[2][0], rate: 1.25}});
let timeout;
try {
  await Promise.race([completed, new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error('Real worker synthesis timed out.')), 30000);
  })]);
} finally { clearTimeout(timeout); }
assert.deepEqual(results.map(result => result.id), [31, 32], 'Queued synthesis must preserve request IDs and order.');
assert.equal(dataFetches, 1, 'Queued synthesis must reuse the same versioned Kurdish data package.');
console.log('Kurmancî engine: sole Kurdish voice, 3 passages, speed changes, versioned same-origin data and queued transferable PCM passed.');
