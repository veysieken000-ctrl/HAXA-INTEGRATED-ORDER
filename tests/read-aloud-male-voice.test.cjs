/* Node + jsdom controller checks. Device voices and PCM are simulated;
 * these checks do not certify the sound of an actual device voice.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(path.join(__dirname, '..', 'js/read-aloud.js'), 'utf8');
const activePages = new Set();
const sentence = 'Opening findings establish a stable relation between the measured states.';
const settle = () => new Promise(resolve => setImmediate(resolve));
let assertions = 0;
function check(condition, message) { assertions += 1; assert.ok(condition, message); }
const locale = {en: 'en-US', tr: 'tr-TR', kmr: 'ku-TR'};
const title = {en: 'English', tr: 'Turkish', kmr: 'Kurdish'};
const maleMarker = /(?:\bmale\b|erkek|nêr)/iu;
function voice(language, gender, uri = `${language}-${gender}`) {
  return {name: `${title[language]} ${gender}`, lang: locale[language], voiceURI: uri};
}
function createPage(language, voices, options = {}) {
  const dom = new JSDOM(`<!doctype html><html lang="${language}"><head><title>Male voice preference</title><meta name="citation_version" content="v03"></head><body><main id="full-text"><p>${sentence}</p><p>A later passage retains the scope and evidence of the argument.</p></main></body></html>`, {
    url: `https://example.test/publications/MALE-VOICE/v03/${language}.html`, runScripts: 'outside-only', pretendToBeVisual: true
  });
  const window = dom.window;
  const storage = options.storage || new Map();
  Object.defineProperty(window, 'localStorage', {configurable: true, value: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(String(key), String(value)); }, removeItem(key) { storage.delete(key); }
  }});
  const speech = {voices, calls: [], current: null, listeners: [], cancels: 0,
    getVoices() { return this.voices; }, cancel() { this.cancels += 1; }, pause() {}, resume() {},
    addEventListener(name, callback) { if (name === 'voiceschanged') this.listeners.push(callback); },
    speak(utterance) { this.calls.push(utterance); this.current = utterance; }
  };
  if (options.nativeAPI !== false) {
    Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: speech});
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  }
  const audio = {calls: [], started: [], currentTime: 0};
  if (options.webAudio !== false) {
    window.Worker = function () {};
    window.AudioContext = class {
      constructor() { this.state = 'running'; this.destination = {}; }
      get currentTime() { return audio.currentTime; }
      resume() { return Promise.resolve(); }
      close() { this.state = 'closed'; return Promise.resolve(); }
      createBuffer(channels, length, sampleRate) {
        const samples = new window.Float32Array(length);
        return {length, sampleRate, duration: length / sampleRate, getChannelData() { return samples; }};
      }
      createBufferSource() {
        const node = {buffer: null, startArgs: [], connect() {}, stop() {}, start(...args) { node.startArgs = args; audio.started.push(node); }};
        return node;
      }
    };
    window.ZanistarastKurmanci = {KurmanjiSynth: class {
      synthesize(text, rate, language) {
        audio.calls.push({text, rate, language});
        return Promise.resolve({samples: new window.Float32Array(220500), sampleRate: 22050});
      }
      destroy() {}
    }};
  }
  activePages.add(dom);
  const close = window.close.bind(window);
  window.close = () => { activePages.delete(dom); close(); };
  window.eval(source);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return {dom, window, document: window.document, speech, audio, storage};
}
const select = page => page.document.querySelector('[data-reader-voice]');
const action = (page, name) => page.document.querySelector(`.read-aloud-controls [data-action="${name}"]`);
const progress = page => page.window.ZanistarastReader.getProgress();
const note = page => page.document.querySelector('.read-aloud-voice-note').textContent;
function choose(page, value) { select(page).value = value; select(page).dispatchEvent(new page.window.Event('change')); }
function assertNoAutoplay(page) {
  check(page.speech.calls.length === 0 && page.audio.calls.length === 0 && page.audio.started.length === 0, 'Voice selection and bookmark restoration must wait for a visitor action');
}

async function testKnownMaleDefaults() {
  for (const language of Object.keys(locale)) {
    const female = voice(language, 'Female');
    const male = voice(language, 'Male');
    const page = createPage(language, [female, male]);
    assertNoAutoplay(page);
    check(maleMarker.test(select(page).selectedOptions[0].textContent), `${language}: automatic selection must identify a recognized male device voice`);
    page.window.speakArticle();
    await settle();
    check(page.speech.current && page.speech.current.voice.voiceURI === male.voiceURI, `${language}: the same-language male voice must take priority over a female voice listed first`);
    check(page.speech.current.lang === locale[language], `${language}: the native male voice must retain its language`);
    check(page.audio.calls.length === 0, `${language}: a recognized male device voice must not need the site synthesizer`);
    page.dom.window.close();
  }
}

async function testBundledMaleDefaults() {
  for (const language of Object.keys(locale)) {
    for (const gender of ['Female', 'Unclassified']) {
      const otherLanguage = language === 'en' ? 'tr' : 'en';
      const page = createPage(language, [voice(language, gender), voice(otherLanguage, 'Male')]);
      assertNoAutoplay(page);
      check(maleMarker.test(select(page).selectedOptions[0].textContent), `${language}/${gender}: automatic fallback must identify the bundled male voice`);
      page.window.speakArticle();
      await settle();
      check(page.speech.calls.length === 0 && page.audio.started.length === 1, `${language}/${gender}: female, unknown or foreign male voices must not silently replace the bundled same-language male voice`);
      check(page.audio.calls[0].language === language, `${language}: synthesized speech must receive the article language as its third argument`);
      check(page.audio.calls[0].text === sentence && page.audio.calls[0].rate === 0.95, `${language}: the male default must retain the article text and speed`);
      page.dom.window.close();
    }
    const independent = createPage(language, [], {nativeAPI: false});
    assertNoAutoplay(independent);
    check(!action(independent, 'read').disabled, `${language}: male site speech must work without Web Speech device voices`);
    independent.window.speakArticle();
    await settle();
    check(independent.audio.started.length === 1 && independent.audio.calls[0].language === language, `${language}: speech must be routed correctly without the native speech API`);
    independent.dom.window.close();
  }
}

async function testExplicitChoiceAndReadingPosition() {
  const female = voice('en', 'Female', 'chosen-female');
  const male = voice('en', 'Male', 'automatic-male');
  const page = createPage('en', [female, male]);
  choose(page, '0');
  assertNoAutoplay(page);
  page.window.speakArticle();
  const offset = sentence.indexOf('stable');
  page.speech.current.onboundary({charIndex: offset, name: 'word'});
  page.window.pauseReading();
  page.speech.voices = [voice('en', 'Male', 'new-male'), male, female];
  page.speech.listeners.forEach(callback => callback());
  check(select(page).selectedOptions[0].textContent.includes('Female'), 'A late voice refresh must preserve the visitor’s explicit choice');
  action(page, 'resume').click();
  check(page.speech.current.voice.voiceURI === female.voiceURI && page.speech.current.text === sentence.slice(offset), 'An explicit voice and saved word must survive a refresh and continue');
  page.window.pauseReading();
  choose(page, '__kurmanji__');
  const before = progress(page);
  check(before.charOffset === offset && page.audio.calls.length === 0, 'Selecting a male site voice while paused must retain the bookmark without autoplay');
  action(page, 'resume').click();
  await settle();
  check(page.audio.calls[0].language === 'en', 'Explicit site-voice selection must synthesize the article language');
  check(progress(page).index === before.index && Math.abs(page.audio.started[0].startArgs[1] / 10 - offset / sentence.length) < 0.002, 'Changing from native speech to the male site voice must retain the reading place');
  page.window.pauseReading();
  const record = JSON.parse(page.storage.get(progress(page).storageKey));
  check(record.voiceKey === 'builtin-en:espeak-0.4.1-m3-v2', 'Saved site-voice identity must include its male engine revision and language');
  page.dom.window.close();
}

function testUnsupportedWebAudioFallback() {
  const warning = {en: /unavailable|may differ/u, tr: /kullanılamıyor|farklı olabilir/u, kmr: /nayê bikaranîn|dikare cuda/u};
  for (const language of Object.keys(locale)) {
    const unknown = voice(language, 'Unclassified');
    const page = createPage(language, [unknown], {webAudio: false});
    assertNoAutoplay(page);
    check(!maleMarker.test(select(page).selectedOptions[0].textContent), `${language}: an unclassified device fallback must not be labelled male`);
    check(warning[language].test(note(page)), `${language}: unavailable male synthesis must be explained truthfully`);
    check(!action(page, 'read').disabled, `${language}: unsupported Web Audio must not disable a usable device voice`);
    page.window.speakArticle();
    check(page.speech.current && page.speech.current.voice.voiceURI === unknown.voiceURI, `${language}: an available fallback device voice must remain usable`);
    page.dom.window.close();
  }
}

async function testOldAudioClockIsNotReused() {
  const storage = new Map();
  const seed = createPage('kmr', [], {storage});
  seed.window.speakArticle();
  await settle();
  seed.window.pauseReading();
  const key = progress(seed).storageKey;
  const record = JSON.parse(storage.get(key));
  check(record.voiceKey === 'builtin-kmr:espeak-0.4.1-m3-v2', 'The male Kurmancî voice must use a revised saved-audio identity');
  const offset = sentence.indexOf('stable');
  storage.set(key, JSON.stringify({...record, voiceKey: 'builtin-ku:espeak-0.4.1-v1', charOffset: offset, audioOffset: 9, audioDuration: 10}));
  seed.dom.window.close();
  const restored = createPage('kmr', [], {storage});
  assertNoAutoplay(restored);
  check(progress(restored).charOffset === offset, 'An older site-voice bookmark must retain its saved word');
  action(restored, 'resume').click();
  await settle();
  const audioOffset = restored.audio.started[0].startArgs[1];
  check(Math.abs(audioOffset - 9) > 1, 'The male voice must not reuse an old voice’s exact audio clock');
  check(Math.abs(audioOffset / 10 - offset / sentence.length) < 0.002, 'An old voice bookmark must continue at the saved word’s relative place in the new voice');
  restored.dom.window.close();
}

async function testDisappearingMaleVoiceWaitsForGesture() {
  const male = voice('en', 'Male', 'disappearing-device-male');
  const female = voice('en', 'Female');
  const page = createPage('en', [male, female]);
  page.window.speakArticle();
  const offset = sentence.indexOf('stable');
  page.speech.current.onboundary({charIndex: offset, name: 'word'});
  const staleEnd = page.speech.current.onend;
  page.speech.voices = [female];
  page.speech.listeners.forEach(callback => callback());
  await settle();
  check(progress(page).mode === 'paused', 'A disappearing active device voice must pause before switching speech engines');
  check(page.audio.calls.length === 0 && page.audio.started.length === 0, 'A voice-refresh event must not initialize site speech without a new visitor action');
  check(progress(page).charOffset === offset && !action(page, 'resume').disabled, 'The interrupted male voice must retain its word bookmark and offer continue');
  staleEnd({});
  check(page.audio.calls.length === 0 && page.speech.calls.length === 1, 'A stale native end callback must not start a replacement engine');
  action(page, 'resume').click();
  await settle();
  check(page.audio.started.length === 1 && page.audio.calls[0].language === 'en', 'A visitor continue action must start the available bundled male voice');
  check(Math.abs(page.audio.started[0].startArgs[1] / 10 - offset / sentence.length) < 0.002, 'A resumed replacement voice must retain the interrupted word position');
  page.dom.window.close();
}

async function main() {
  await testKnownMaleDefaults();
  await testBundledMaleDefaults();
  await testExplicitChoiceAndReadingPosition();
  testUnsupportedWebAudioFallback();
  await testOldAudioClockIsNotReused();
  await testDisappearingMaleVoiceWaitsForGesture();
  console.log(`PASS: ${assertions} male-voice selection assertions; simulated speech only.`);
}
main().catch(error => { for (const page of activePages) page.window.close(); console.error(error); process.exitCode = 1; });
