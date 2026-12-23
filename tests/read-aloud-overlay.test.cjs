/* Node + jsdom regression checks for the reader's media overlay.
 * Speech, Web Audio and browser timers are simulated; no device audio is used.
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const source = fs.readFileSync(path.join(__dirname, '..', 'js/read-aloud.js'), 'utf8');
const openPages = new Set();
let assertions = 0;
function check(condition, message) { assertions += 1; assert.ok(condition, message); }
const settle = () => new Promise(resolve => setImmediate(resolve));

function installClock(window) {
  let now = Date.now();
  let sequence = 0;
  const timers = new Map();
  const schedule = (callback, delay, repeat, args) => {
    const id = ++sequence;
    timers.set(id, {id, time: now + Math.max(0, Number(delay) || 0), repeat, callback: () => callback(...args)});
    return id;
  };
  window.Date.now = () => now;
  window.setTimeout = (callback, delay, ...args) => schedule(callback, delay, 0, args);
  window.setInterval = (callback, delay, ...args) => schedule(callback, delay, Math.max(1, Number(delay) || 1), args);
  window.clearTimeout = window.clearInterval = id => timers.delete(id);
  return {
    clear: () => timers.clear(),
    advance(milliseconds) {
      const end = now + milliseconds;
      let count = 0;
      while (true) {
        const timer = Array.from(timers.values()).filter(value => value.time <= end).sort((a, b) => a.time - b.time || a.id - b.id)[0];
        if (!timer) break;
        assert.ok(++count < 10000, 'Fake browser timer loop did not settle');
        now = timer.time;
        if (timer.repeat) timer.time += timer.repeat;
        else timers.delete(timer.id);
        timer.callback();
      }
      now = end;
    }
  };
}

const fixture = language => `<!doctype html><html lang="${language}"><head><title>Reader overlay</title><meta name="citation_version" content="v03"></head><body>
<nav><a href="#article">Article</a></nav><main id="full-text"><h1>Scientific article title</h1>
<p id="article">A scientific passage states its evidence, its assumptions and the limits of its conclusion.</p>
<p>Another scientific passage carries the argument through to its conclusion.</p>
<h2>References</h2><p>BIBLIOGRAPHY_SENTINEL</p></main></body></html>`;

function createPage(options = {}) {
  const language = options.language || 'en';
  const markup = options.markup || fixture(language);
  const dom = new JSDOM(markup, {url: `https://example.test/publications/OVERLAY/v03/${language}.html`, runScripts: 'outside-only', pretendToBeVisual: true});
  const window = dom.window;
  const clock = installClock(window);
  const storage = options.storage || new Map();
  Object.defineProperty(window, 'localStorage', {configurable: true, value: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(String(key), String(value)); },
    removeItem(key) { storage.delete(key); }
  }});
  const speech = {calls: [], current: null, cancels: 0,
    getVoices() { return [{name: 'English', lang: 'en-US', voiceURI: 'en'}, {name: 'Türkçe', lang: 'tr-TR', voiceURI: 'tr'}, {name: 'Kurmancî', lang: 'ku-TR', voiceURI: 'ku'}]; },
    cancel() { this.cancels += 1; }, resume() {}, pause() {}, addEventListener() {},
    speak(utterance) { this.current = utterance; this.calls.push(utterance); }
  };
  if (!options.builtin) {
    Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: speech});
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  }
  const audio = {pending: [], starts: []};
  if (options.builtin) {
    window.Worker = function () {};
    window.AudioContext = class {
      constructor() { this.state = 'running'; this.destination = {}; this.currentTime = 0; }
      resume() { return Promise.resolve(); }
      close() { this.state = 'closed'; return Promise.resolve(); }
      createBuffer(channels, length, sampleRate) {
        const samples = new window.Float32Array(length);
        return {length, sampleRate, duration: length / sampleRate, getChannelData() { return samples; }};
      }
      createBufferSource() {
        const node = {buffer: null, connect() {}, stop() {}, start() { audio.starts.push(node); }};
        return node;
      }
    };
    window.ZanistarastKurmanci = {KurmanjiSynth: class {
      synthesize() {
        return new Promise(resolve => audio.pending.push(() => resolve({samples: new window.Float32Array(22050), sampleRate: 22050})));
      }
      destroy() {}
    }};
  }
  openPages.add(dom);
  const close = window.close.bind(window);
  window.close = () => { clock.clear(); openPages.delete(dom); close(); };
  window.eval(source);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return {dom, window, document: window.document, clock, storage, speech, audio};
}

const panel = page => page.document.querySelector('.read-aloud-controls');
const action = (page, name) => panel(page).querySelector(`[data-action="${name}"]`);
const overlay = page => page.document.querySelector('.read-aloud-overlay');
const mode = page => panel(page).dataset.readingState;
const visible = page => Boolean(overlay(page)) && !overlay(page).hidden && overlay(page).getAttribute('aria-hidden') !== 'true';
const phase = page => overlay(page).dataset.overlayKind;

function testPlayAndPauseTiming() {
  const page = createPage();
  check(Boolean(overlay(page)) && !visible(page), 'A fresh article must keep the media overlay hidden');
  check(overlay(page).tabIndex === -1, 'Hidden media feedback must stay out of keyboard navigation');
  action(page, 'read').click();
  check(mode(page) === 'reading' && visible(page) && phase(page) === 'play', 'Accepted playback must flash the play icon');
  page.clock.advance(500);
  check(visible(page), 'The play indication must remain visible long enough to see');
  action(page, 'pause').click();
  const staleEnd = page.speech.current.onend;
  check(mode(page) === 'paused' && visible(page) && phase(page) === 'pause', 'Pause must display a persistent pause icon');
  check(overlay(page).tabIndex === 0, 'The visible media control must be reachable by keyboard');
  page.clock.advance(5000);
  staleEnd({});
  check(mode(page) === 'paused' && visible(page) && phase(page) === 'pause', 'Old play timers and stale speech callbacks must not hide a paused indication');
  action(page, 'resume').click();
  check(visible(page) && phase(page) === 'play', 'Continue must flash the play icon');
  page.clock.advance(1500);
  check(!visible(page) && mode(page) === 'reading', 'The play overlay must disappear while speech continues');
  page.speech.current.onend({});
  check(!visible(page) && mode(page) === 'reading', 'Advancing to another utterance must not flash play again');
  action(page, 'restart').click();
  check(visible(page) && phase(page) === 'play', 'Restart must flash play once');
  page.clock.advance(1500);
  check(!visible(page), 'Restart feedback must also disappear');
  page.dom.window.close();
}

function testOverlayClickAndSavedState() {
  const storage = new Map();
  const page = createPage({storage});
  action(page, 'read').click();
  page.speech.current.onboundary({charIndex: 11, name: 'word'});
  action(page, 'stop').click();
  check(mode(page) === 'idle' && visible(page) && phase(page) === 'pause', 'Explicit stop with a saved position must retain the pause indication');
  page.clock.advance(5000);
  check(visible(page) && phase(page) === 'pause', 'A stopped saved reading must not lose its pause indicator');
  page.dom.window.close();

  const restored = createPage({storage});
  check(restored.speech.calls.length === 0 && visible(restored) && phase(restored) === 'pause', 'Restored bookmarks must show pause without autoplay');
  const badge = overlay(restored);
  check(badge.tagName === 'BUTTON' && Boolean(badge.getAttribute('aria-label')), 'The centered media control must have a keyboard-accessible name');
  const calls = restored.speech.calls.length;
  const target = badge.querySelector('svg path') || badge.querySelector('svg') || badge;
  target.dispatchEvent(new restored.window.MouseEvent('click', {bubbles: true, button: 0, detail: 1}));
  check(mode(restored) === 'reading' && restored.speech.calls.length === calls + 1, 'Clicking the overlay graphic must resume exactly once without a document-tap reversal');
  check(visible(restored) && phase(restored) === 'play', 'The overlay control must provide play feedback after continue');
  badge.click();
  check(mode(restored) === 'paused' && phase(restored) === 'pause', 'Clicking visible play feedback must pause exactly once');
  restored.clock.advance(5000);
  check(visible(restored), 'An overlay-triggered pause must remain visible');
  restored.dom.window.close();
}

function testTerminalStates() {
  const failed = createPage();
  action(failed, 'read').click();
  failed.speech.current.onerror({error: 'voice-unavailable'});
  check(mode(failed) === 'idle' && !visible(failed), 'Speech errors must hide the overlay');
  failed.clock.advance(2000);
  check(!visible(failed), 'An old play timer must not resurrect feedback after an error');
  failed.dom.window.close();

  const completed = createPage();
  action(completed, 'read').click();
  let count = 0;
  while (mode(completed) === 'reading' && count++ < 20) completed.speech.current.onend({});
  check(count < 20 && mode(completed) === 'idle' && !visible(completed), 'Article completion must hide media feedback');
  completed.clock.advance(2000);
  check(!visible(completed), 'Completed reading must stay hidden after timer expiry');
  completed.dom.window.close();

  const leaving = createPage();
  action(leaving, 'read').click();
  action(leaving, 'pause').click();
  leaving.window.dispatchEvent(new leaving.window.Event('pagehide'));
  check(!visible(leaving), 'Leaving the page must remove a persistent paused overlay');
  leaving.clock.advance(5000);
  check(!visible(leaving), 'Page-hide cleanup must cancel remaining overlay timers');
  const calls = leaving.speech.calls.length;
  const restored = new leaving.window.Event('pageshow');
  Object.defineProperty(restored, 'persisted', {value: true});
  leaving.window.dispatchEvent(restored);
  check(visible(leaving) && phase(leaving) === 'pause', 'Returning from the browser back-forward cache must restore saved pause feedback');
  check(mode(leaving) === 'idle' && leaving.speech.calls.length === calls, 'Back-forward cache restoration must never autoplay saved speech');
  leaving.clock.advance(5000);
  check(visible(leaving) && phase(leaving) === 'pause', 'Restored pause feedback must remain visible beyond the old play timeout');
  leaving.dom.window.close();
}

async function testPauseWhilePreparing() {
  const page = createPage({language: 'kmr', builtin: true});
  action(page, 'read').click();
  await settle();
  check(mode(page) === 'loading' && visible(page) && phase(page) === 'play', 'Accepted built-in preparation must show start feedback');
  action(page, 'pause').click();
  page.clock.advance(5000);
  page.audio.pending[0]();
  await settle();
  check(mode(page) === 'paused' && visible(page) && phase(page) === 'pause' && page.audio.starts.length === 0, 'A paused loading result must not play or hide the pause icon');
  action(page, 'resume').click();
  await settle();
  check(mode(page) === 'reading' && visible(page) && phase(page) === 'play', 'Continuing a prepared passage must flash play');
  page.clock.advance(1500);
  check(!visible(page) && page.audio.starts.length === 1, 'Prepared playback must continue after its play icon disappears');
  page.dom.window.close();
}

function testLocalizedIconsAndExtraction() {
  const labels = {
    en: ['Read full text', 'Pause', 'Continue from last position', 'Stop', 'Restart from beginning'],
    tr: ['Tam metni oku', 'Duraklat', 'Kaldığım yerden devam et', 'Durdur', 'Baştan başlat'],
    kmr: ['Hemû metnê bixwîne', 'Rawestîne', 'Ji cihê mayî berdewam bike', 'Bisekinîne', 'Ji destpêkê bixwîne']
  };
  for (const [language, expected] of Object.entries(labels)) {
    const page = createPage({language, markup: `<!doctype html><html lang="${language}"><head><title>Overlay extraction</title></head><body><h1>Scientific title</h1><p>Scientific argument retained in the article reading.</p></body></html>`});
    const buttons = Array.from(panel(page).querySelectorAll('.read-aloud-buttons button'));
    check(buttons.length === 5, `${language}: all five panel controls must remain available`);
    buttons.forEach((button, index) => {
      check(button.textContent.includes(expected[index]) && (button.getAttribute('aria-label') || button.textContent).includes(expected[index]), `${language}: the media icon must retain its localized accessible label`);
      const svg = button.querySelector('svg');
      check(svg && svg.getAttribute('aria-hidden') === 'true', `${language}: decorative panel SVG icons must be hidden from assistive technology`);
    });
    for (const svg of page.document.querySelectorAll('svg')) {
      const title = page.document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = 'SVG_UI_SENTINEL'; svg.appendChild(title);
    }
    const text = page.window.ZanistarastReader.extractText(page.document);
    check(text.includes('Scientific argument') && !text.includes('SVG_UI_SENTINEL') && !text.includes(expected[2]), `${language}: SVG and media-control text must not enter the spoken article`);
    page.dom.window.close();
  }
}

async function main() {
  testPlayAndPauseTiming();
  testOverlayClickAndSavedState();
  testTerminalStates();
  await testPauseWhilePreparing();
  testLocalizedIconsAndExtraction();
  console.log(`PASS: ${assertions} media-overlay assertions; simulated speech and timers only.`);
}

main().catch(error => { for (const page of openPages) page.window.close(); console.error(error); process.exitCode = 1; });
