/* SPDX-License-Identifier: GPL-3.0-only */
/* Runs the bundled eSpeak NG Kurdish voice off the page's main thread. */
import createESpeak from '../vendor/espeak-ng/espeak-ng.js?v=20261224-2';

let enginePromise;
let queued = 0;
let queue = Promise.resolve();
const MAX_PENDING = 8;

function engine() {
  if (!enginePromise) {
    const dataURL = new URL('../vendor/espeak-ng/espeak-ng.data?v=20261224-2', import.meta.url);
    enginePromise = fetch(dataURL, {credentials: 'same-origin'}).then(async response => {
      if (!response.ok) throw new Error('The Kurmancî speech data could not load.');
      const data = await response.arrayBuffer();
      return createESpeak({getPreloadedPackage(_name, expectedSize) {
        if (data.byteLength !== expectedSize) throw new Error('The Kurmancî speech package size is invalid.');
        return data;
      }});
    }).then(module => {
      const speaker = new module.eSpeakNGWorker();
      if (speaker.set_voice('Kurdish', 'ku') !== 0) throw new Error('The bundled Kurdish voice is unavailable.');
      speaker.set_pitch(50);
      speaker.set_volume(100);
      return speaker;
    }).catch(error => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

async function synthesize(text, rate) {
  const speaker = await engine();
  const sampleRate = speaker.get_samplerate();
  speaker.set_rate(Math.round(175 * rate));
  const blocks = [];
  let length = 0;
  let exceeded = false;
  speaker.synthesize(text, data => {
    if (length + data.length > sampleRate * 120) { exceeded = true; return true; }
    if (data.length) { blocks.push(data); length += data.length; }
    return false;
  });
  if (exceeded || !length) throw new Error('The Kurmancî speech passage could not be synthesized.');
  const samples = new Float32Array(length);
  let offset = 0;
  for (const block of blocks) {
    for (let i = 0; i < block.length; i++) samples[offset + i] = block[i] / 32768;
    offset += block.length;
  }
  return {samples, sampleRate};
}

self.onmessage = event => {
  const {id, text, rate} = event.data || {};
  if (!Number.isSafeInteger(id) || id < 1) return;
  if (typeof text !== 'string' || !text.trim() || text.length > 220 ||
      !Number.isFinite(rate) || rate < 0.5 || rate > 2) {
    self.postMessage({id, error: 'Invalid Kurmancî speech passage or reading speed.'});
    return;
  }
  if (queued >= MAX_PENDING) { self.postMessage({id, error: 'The Kurmancî speech queue is full.'}); return; }
  queued += 1;
  queue = queue.then(async () => {
    try {
      const result = await synthesize(text, rate);
      self.postMessage({id, samples: result.samples, sampleRate: result.sampleRate}, [result.samples.buffer]);
    } catch (error) {
      self.postMessage({id, error: error instanceof Error ? error.message : 'Kurmancî speech synthesis failed.'});
    } finally { queued -= 1; }
  });
};
