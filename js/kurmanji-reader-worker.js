/* SPDX-License-Identifier: GPL-3.0-only */
/* Runs the bundled English, Turkish and Kurdish male voices off the main thread. */
import createESpeak from '../vendor/espeak-ng/espeak-ng.js?v=20261224-1';

let enginePromise;
let queued = 0;
let queue = Promise.resolve();
const MAX_PENDING = 8;
const maleVoices = {en: 'en+m3', tr: 'tr+m3', kmr: 'ku+m3'};

function engine() {
  if (!enginePromise) {
    // The official preload hook versions the data request without modifying the
    // generated loader's locateFile implementation.
    const dataURL = new URL('../vendor/espeak-ng/espeak-ng.data?v=20261224-1', import.meta.url);
    enginePromise = fetch(dataURL, {credentials: 'same-origin'}).then(async response => {
      if (!response.ok) throw new Error('The site speech data could not load.');
      const data = await response.arrayBuffer();
      return createESpeak({getPreloadedPackage(_name, expectedSize) {
        if (data.byteLength !== expectedSize) throw new Error('The site speech package size is invalid.');
        return data;
      }});
    }).then(module => {
      const variant = module.FS.readFile('/usr/share/espeak-ng-data/voices/!v/m3', {encoding: 'utf8'});
      if (!/^gender male$/m.test(variant) || !/^name male3$/m.test(variant)) throw new Error('The bundled male voice variant is unavailable.');
      const speaker = new module.eSpeakNGWorker();
      speaker.set_volume(100);
      return speaker;
    }).catch(error => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

async function synthesize(text, rate, language) {
  const speaker = await engine();
  // A null language parameter selects the named-voice API, which applies +m3.
  // Voice-properties selection with a language could silently ignore that suffix.
  if (speaker.set_voice(maleVoices[language], null) !== 0) throw new Error('The requested male voice could not be selected.');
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
  if (exceeded || !length) throw new Error('The site speech passage could not be synthesized.');
  const samples = new Float32Array(length);
  let offset = 0;
  for (const block of blocks) {
    for (let i = 0; i < block.length; i++) samples[offset + i] = block[i] / 32768;
    offset += block.length;
  }
  return {samples, sampleRate};
}

self.onmessage = event => {
  const {id, text, rate, language: requestedLanguage = 'kmr'} = event.data || {};
  const language = requestedLanguage === 'ku' ? 'kmr' : requestedLanguage;
  if (!Number.isSafeInteger(id) || id < 1) return;
  if (typeof text !== 'string' || !text.trim() || text.length > 220 ||
      !Number.isFinite(rate) || rate < 0.5 || rate > 2 || !Object.hasOwn(maleVoices, language)) {
    self.postMessage({id, error: 'Invalid site speech passage, language or reading speed.'});
    return;
  }
  if (queued >= MAX_PENDING) { self.postMessage({id, error: 'The site speech queue is full.'}); return; }
  queued += 1;
  queue = queue.then(async () => {
    try {
      const result = await synthesize(text, rate, language);
      self.postMessage({id, samples: result.samples, sampleRate: result.sampleRate}, [result.samples.buffer]);
    } catch (error) {
      self.postMessage({id, error: error instanceof Error ? error.message : 'Site speech synthesis failed.'});
    } finally { queued -= 1; }
  });
};
