/* Run with Node and jsdom available (for example NODE_PATH=/path/to/node_modules).
 * These tests simulate the browser speech events. They do not certify a device voice.
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const moduleText = fs.readFileSync(process.env.READ_ALOUD_MODULE || path.join(root, 'js/read-aloud.js'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'publication-catalog.json'), 'utf8'));
const normal = value => value.replace(/\s+/gu, ' ').trim();
const administrativeHeadings = new Set([
  'contribution and data statement', 'katkı ve veri açıklaması', 'beyana beşdarî û daneyan',
  'acknowledgment of assistance', 'yapay zekâ desteği', 'ragihandina alîkariyê',
  'assistance and responsibility', 'alîkarî û berpirsiyarî', 'declarations', 'beyanlar', 'beyan',
  'ai assistance', 'alîkariya îstîxbarata çêkirî', 'assistance and responsibility statement',
  'daxuyaniya alîkarî û berpirsiyariyê', 'methods statement on ai assistance', 'statements and declarations',
  'yöntemde yapay zekâ desteği', 'piştgiriya hişmendiya çêkirî di rêbazê de', 'daxuyanî',
  'research assistance', 'araştırma desteği', 'piştgiriya lêkolînê', 'statements',
  'research and contribution statement', 'araştırma ve katkı beyanı', 'beyana vekolînê û beşdariyê',
  'assistance statement', 'katkı beyanı', 'daxuyaniya alîkariyê', 'daxuyaniya lêkolîn û beşdariyê',
  'daxuyaniya beşdariyê', 'daxuyaniya lêkolîn û amadekirinê', 'beyan û ragihandin',
  'data statement', 'veri beyanı', 'daxuyaniya daneyan'
]);
let checks = 0;
const openPages = new Set();
function check(condition, message) { checks += 1; assert.ok(condition, message); }

function createPage(markup, voices = [
  {name: 'English', lang: 'en-US', voiceURI: 'test-en', default: true},
  {name: 'Türkçe', lang: 'tr-TR', voiceURI: 'test-tr'},
  {name: 'Kurmancî', lang: 'ku-TR', voiceURI: 'test-ku'}
], options = {}) {
  const dom = new JSDOM(markup, {url: options.url || 'https://example.test/publications/test/en.html', runScripts: 'outside-only', pretendToBeVisual: true});
  const window = dom.window;
  openPages.add(dom);
  const close = window.close.bind(window);
  window.close = () => { openPages.delete(dom); close(); };
  if (options.version) {
    const version = window.document.createElement('meta');
    version.name = 'citation_version'; version.content = options.version;
    window.document.head.appendChild(version);
  }
  if (options.storage) {
    const storage = options.storage;
    Object.defineProperty(window, 'localStorage', {configurable: true, value: {
      get length() { return storage.size; },
      key(index) { return Array.from(storage.keys())[index] || null; },
      getItem(key) { return storage.has(String(key)) ? storage.get(String(key)) : null; },
      setItem(key, value) { storage.set(String(key), String(value)); },
      removeItem(key) { storage.delete(String(key)); }, clear() { storage.clear(); }
    }});
  }
  if (options.blockedStorage) Object.defineProperty(window, 'localStorage', {configurable: true, get() { throw new Error('Storage blocked'); }});
  const speech = {
    voices, calls: [], current: null, cancels: 0, listeners: [],
    getVoices() { return this.voices; },
    cancel() { this.cancels += 1; },
    speak(utterance) { this.calls.push(utterance); this.current = utterance; if (utterance.onstart) utterance.onstart({}); },
    pause() { this.paused = true; },
    resume() { this.paused = false; },
    addEventListener(name, callback) { if (name === 'voiceschanged') this.listeners.push(callback); },
    removeEventListener() {}
  };
  if (!options.unsupported) {
    Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: speech});
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  }
  const builtin = {syntheses: [], pending: [], sources: [], started: [], buffers: [], resumes: 0, destroys: 0, currentTime: 0, contexts: []};
  if (options.builtin) {
    window.Worker = function () {};
    window.AudioContext = class {
      constructor() { this.state = 'suspended'; this.destination = {}; this.sampleRate = 22050; builtin.contexts.push(this); }
      get currentTime() { return builtin.currentTime; }
      resume() { this.state = 'running'; builtin.resumes += 1; return Promise.resolve(); }
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
      close() { this.state = 'closed'; return Promise.resolve(); }
      createBuffer(channels, length, sampleRate) {
        const data = new window.Float32Array(length);
        const buffer = {length, sampleRate, duration: length / sampleRate, numberOfChannels: channels,
          getChannelData() { return data; }, copyToChannel(samples) { data.set(samples); }};
        builtin.buffers.push(buffer);
        return buffer;
      }
      createBufferSource() {
        const source = {buffer: null, stopped: 0, playbackRate: {value: 1}, startArgs: [],
          connect() {}, disconnect() {}, start(...args) { source.startArgs = args; builtin.started.push(source); }, stop() { source.stopped += 1; }};
        builtin.sources.push(source);
        return source;
      }
    };
    window.ZanistarastKurmanci = {KurmanjiSynth: class {
      synthesize(text, rate) {
        builtin.syntheses.push({text, rate});
        if (options.failSynth) return Promise.reject(new Error('Test synthesis failure'));
        const length = options.audioLength ? Math.round(options.audioLength * (options.scaleDuration ? 0.95 / rate : 1)) : 4;
        const samples = new window.Float32Array(length);
        samples.set([0.25, -0.5, 0.125, 0].slice(0, samples.length));
        const audio = {samples, sampleRate: 22050};
        if (options.deferSynth) return new Promise((resolve, reject) => builtin.pending.push({resolve: () => resolve(audio), reject}));
        return Promise.resolve(audio);
      }
      destroy() { builtin.destroys += 1; }
    }};
  }
  window.eval(moduleText);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return {dom, window, speech, builtin, document: window.document};
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const panelOf = page => page.document.querySelector('.read-aloud-controls');
const actionOf = (page, name) => panelOf(page).querySelector(`[data-action="${name}"]`);
const initialFindings = 'Opening findings establish a stable relation between the measured states.';
const progressFixture = (lang = 'en') => `<!doctype html><html lang="${lang}"><head><title>Progress article</title></head><body><nav><a href="#source">Source</a></nav><main id="full-text"><p id="findings">${initialFindings}</p><p>Another scientific passage retains the context, the assumptions and the limits of these results.</p><p>Final scientific passage concludes the argument.</p></main></body></html>`;

function pointer(page, target, type, x, y) {
  const event = new page.window.MouseEvent(type, {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0});
  Object.defineProperty(event, 'pointerId', {value: 1});
  Object.defineProperty(event, 'pointerType', {value: 'touch'});
  target.dispatchEvent(event);
}
function tap(page, target, options = {}) {
  // Distinct taps are separated on the browser clock; no real timer delay is needed.
  page.tapTime = (page.tapTime || Date.now()) + 500;
  page.window.Date.now = () => page.tapTime;
  pointer(page, target, 'pointerdown', 20, 20);
  if (options.scroll) {
    Object.defineProperty(page.window, 'scrollY', {configurable: true, value: 100});
    Object.defineProperty(page.window, 'pageYOffset', {configurable: true, value: 100});
    page.window.dispatchEvent(new page.window.Event('scroll'));
  }
  pointer(page, target, 'pointerup', options.drag ? 80 : 20, 20);
  target.dispatchEvent(new page.window.MouseEvent('click', {bubbles: true, cancelable: true, button: 0, clientX: options.drag ? 80 : 20, clientY: 20, detail: options.detail || 1}));
}

const fixture = (lang = 'en', content = '') => `<!doctype html><html lang="${lang}"><head><title>Test article</title><style>.test-hidden{display:none}</style></head><body>
<nav>NAVIGATION_SENTINEL</nav><p class="publication-meta">PUBLICATION_SENTINEL</p>
<main id="full-text"><header id="title-block-header"><h1>Scientific title</h1><p class="subtitle">Scientific subtitle</p></header>
<p>ORCID: 0000-0000-0000-0000</p><aside class="publication-note">NOTICE_SENTINEL</aside>
<h2>Abstract</h2><p>ABSTRACT_SENTINEL. A scientific result is explained with its assumptions and limits.</p>
<h2>1. Research scope</h2><p>SCOPE_SENTINEL remains part of the scientific reading.</p>
<h2>2. Assistance that changes the tested capacity</h2><p>SCIENTIFIC_ASSISTANCE_SENTINEL is substantive research.</p>
<p hidden>HIDDEN_ATTRIBUTE_SENTINEL</p><p style="display:none">CSS_INVISIBLE_SENTINEL</p><p style="visibility:hidden">CSS_VISIBILITY_SENTINEL</p>
<p class="test-hidden">CSS_CLASS_SENTINEL</p>
<p>Equation <math><semantics><mrow><mi>x</mi><mo>=</mo><mn>2</mn></mrow><annotation encoding="application/x-tex">TEX_DUPLICATE_SENTINEL</annotation></semantics></math>.</p>
<table><tr><th>TABLE_HEADING_SENTINEL</th></tr><tr><td>TABLE_VALUE_SENTINEL</td></tr></table>${content}
<h2>References</h2><p>REFERENCE_SENTINEL author and bibliography.</p>
<h2>Appendix A. Scientific derivation</h2><p>APPENDIX_SENTINEL is substantive and follows the reference section.</p>
<h2>Declarations</h2><p>DECLARATION_SENTINEL administration.</p>
</main><footer>FOOTER_SENTINEL</footer></body></html>`;

// Adaptation point: the public diagnostics API exposes the same text sent to speech.
function reader(window) {
  return window.ZanistarastReader;
}

function testExtraction() {
  const page = createPage(fixture());
  const before = page.document.querySelector('main').textContent;
  const text = reader(page.window).extractText(page.document);
  for (const marker of ['Scientific title', 'Scientific subtitle', 'ABSTRACT_SENTINEL', 'SCOPE_SENTINEL', 'SCIENTIFIC_ASSISTANCE_SENTINEL', 'TABLE_HEADING_SENTINEL', 'TABLE_VALUE_SENTINEL', 'APPENDIX_SENTINEL']) {
    check(text.includes(marker), `Scientific content missing: ${marker}`);
  }
  for (const marker of ['NAVIGATION_SENTINEL', 'PUBLICATION_SENTINEL', 'ORCID', 'NOTICE_SENTINEL', 'HIDDEN_ATTRIBUTE_SENTINEL', 'CSS_INVISIBLE_SENTINEL', 'CSS_VISIBILITY_SENTINEL', 'CSS_CLASS_SENTINEL', 'TEX_DUPLICATE_SENTINEL', 'REFERENCE_SENTINEL', 'DECLARATION_SENTINEL', 'FOOTER_SENTINEL']) {
    check(!text.includes(marker), `Non-reading content included: ${marker}`);
  }
  check(page.document.querySelector('main').textContent === before, 'Extraction must preserve the article DOM');
  page.dom.window.close();
}

function testSectionNames() {
  const names = [
    'References', 'Kaynakça', 'Kaynaklar', 'Çavkanî', 'Jêder', 'References and scope of use',
    'Kaynaklar ve kullanılan kapsam', 'Çavkanî û qada bikaranînê',
    'Declarations', 'Beyanlar', 'Daxuyanî', 'AI assistance', 'Yapay zekâ desteği',
    'Contribution and data statement', 'Katkı ve veri açıklaması', 'Research and contribution statement',
    'Daxuyaniya lêkolîn û beşdariyê', 'Assistance and responsibility', 'Alîkarî û berpirsiyarî'
  ];
  for (const heading of names) {
    const page = createPage(fixture().replace('<h2>References</h2>', `<h2>12. ${heading}</h2>`));
    const text = reader(page.window).extractText(page.document);
    check(!text.includes('REFERENCE_SENTINEL'), `${heading}: section must be excluded`);
    check(text.includes('APPENDIX_SENTINEL'), `${heading}: later scientific section must remain readable`);
    page.dom.window.close();
  }
}

function testChunks() {
  const page = createPage(fixture('kmr'));
  const original = 'Kurmancî Türkçe English. '.repeat(400) + 'Final scientific sentence.';
  const chunks = reader(page.window).splitText(original);
  check(chunks.length > 10, 'Long full text must produce multiple speech segments');
  check(chunks.every(chunk => chunk.length > 0 && chunk.length <= 220), 'Speech segment length must be bounded');
  check(normal(chunks.join(' ')) === normal(original), 'Segmentation must retain the whole text in order');
  page.dom.window.close();
}

function testCatalog() {
  let pages = 0;
  let administrativeSections = 0;
  const counts = {en: 0, tr: 0, ku: 0};
  for (const article of catalog.articles) for (const file of article.full_text) {
    const filename = path.join(root, file.path);
    const markup = fs.readFileSync(filename, 'utf8');
    const page = createPage(markup);
    check(Array.from(page.document.querySelectorAll('script[src]')).filter(script => script.getAttribute('src').includes('js/read-aloud.js')).length === 1, `Exactly one reading module must be linked: ${file.path}`);
    check(Array.from(page.document.querySelectorAll('link[rel="stylesheet"]')).filter(link => link.getAttribute('href').includes('css/read-aloud.css')).length === 1, `Reading controls stylesheet missing: ${file.path}`);
    const text = reader(page.window).extractText(page.document);
    check(text.length > 1000, `Empty or truncated scientific reading: ${file.path}`);
    const title = page.document.querySelector('h1');
    check(title && text.includes(normal(title.textContent)), `Article title omitted: ${file.path}`);
    const firstParagraph = Array.from(page.document.querySelectorAll('p')).find(p =>
      normal(p.textContent).length > 300 && !p.closest('nav,aside,.notice,.publication-note,.publication-meta,.meta'));
    if (firstParagraph) check(text.includes(normal(firstParagraph.textContent).slice(0, 100)), `Opening scientific text omitted: ${file.path}`);
    const bibliography = Array.from(page.document.querySelectorAll('h1,h2,h3,h4,h5,h6')).find(h =>
      /^(?:\d+(?:\.\d+)*\.?\s*)?(?:References(?: and scope of use)?|Kaynakça|Kaynaklar(?: ve kullanılan kapsam)?|Çavkanî(?: û qada bikaranînê)?|Jêder)$/iu.test(normal(h.textContent)));
    check(Boolean(bibliography), `No bibliography boundary fixture found: ${file.path}`);
    if (bibliography) {
      let next = bibliography.nextElementSibling;
      while (next && (!normal(next.textContent) || /^H[1-6]$/.test(next.tagName))) next = next.nextElementSibling;
      if (next && normal(next.textContent).length > 45) {
        const marker = normal(next.textContent).slice(0, 45);
        const range = page.document.createRange();
        range.selectNodeContents(page.document.body);
        range.setEndBefore(bibliography);
        const scientificOccurrences = normal(range.cloneContents().textContent).split(marker).length - 1;
        const spokenOccurrences = text.split(marker).length - 1;
        check(spokenOccurrences === scientificOccurrences, `Bibliography included or scientific citation lost: ${file.path}: ${marker}`);
      }
    }
    for (const heading of page.document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
      const key = normal(heading.textContent).toLowerCase().replace(/\u0307/g, '').replace(/^\d+(?:\.\d+)*\.?\s*/, '');
      if (!administrativeHeadings.has(key)) continue;
      const paragraph = heading.nextElementSibling;
      check(paragraph && !/^H[1-6]$/.test(paragraph.tagName), `Administrative section has no testable body: ${file.path}`);
      if (!paragraph) continue;
      const marker = normal(paragraph.textContent).slice(0, 60);
      const range = page.document.createRange();
      range.selectNodeContents(page.document.body);
      range.setEndBefore(heading);
      const scientificOccurrences = normal(range.cloneContents().textContent).split(marker).length - 1;
      check(text.split(marker).length - 1 === scientificOccurrences, `Administrative statement included: ${file.path}: ${key}`);
      administrativeSections += 1;
    }
    check(typeof page.window.speakArticle === 'function', `Legacy reading API missing: ${file.path}`);
    pages += 1;
    counts[file.language] += 1;
    page.dom.window.close();
  }
  check(pages === 225 && Object.values(counts).every(count => count === 75), 'Current EN/TR/KU coverage must be complete');
  check(administrativeSections >= 75, 'Administrative end sections must be covered across the current catalogue');
  console.log(`PASS: ${pages} current full-text pages (${JSON.stringify(counts)}); ${administrativeSections} administrative sections excluded.`);
}

function testSpeech() {
  for (const [lang, expected] of [['en', 'en-US'], ['tr', 'tr-TR'], ['kmr', 'ku-TR']]) {
    const page = createPage(fixture(lang, `<p>${'A complete scientific sentence about the research. '.repeat(40)}</p>`));
    page.window.speakArticle();
    check(page.speech.calls.length > 0, `${lang}: reading did not start`);
    check(page.speech.current.voice.lang === expected, `${lang}: incorrect voice selected`);
    check(page.speech.current.text.length < 500, `${lang}: long article not split into short speech segments`);
    const initial = page.speech.current;
    const count = page.speech.calls.length;
    if (initial.onend) initial.onend({});
    check(page.speech.calls.length === count + 1, `${lang}: next article segment not queued`);
    const stale = page.speech.current;
    page.window.stopReading();
    const stoppedCount = page.speech.calls.length;
    if (stale.onend) stale.onend({});
    check(page.speech.calls.length === stoppedCount, `${lang}: stopped speech restarted by a stale callback`);
    page.window.speakArticle();
    const retainedText = page.speech.current.text;
    page.window.pauseReading();
    page.window.resumeReading();
    check(page.speech.calls.length >= stoppedCount + 1, `${lang}: resume lost the reading`);
    check(page.speech.current.text === retainedText, `${lang}: engines without boundary events must resume the current passage`);
    page.window.stopReading();
    page.dom.window.close();
  }
}

function testControlsAndMissingVoice() {
  const page = createPage(fixture('kmr'), [{name: 'English', lang: 'en-US', voiceURI: 'en'}]);
  reader(page.window).mount();
  reader(page.window).mount();
  check(page.document.querySelectorAll('.read-aloud-controls').length === 1, 'Repeated initialization must not duplicate the controls');
  page.window.eval(moduleText);
  check(page.document.querySelectorAll('.read-aloud-controls').length === 1, 'Loading the shared module twice must remain safe');
  check(page.speech.calls.length === 0, 'Reading must wait for the visitor to start it');
  const status = page.document.querySelector('.read-aloud-controls [role="status"]');
  check(Boolean(status), 'Reading status must be accessible');
  page.window.speakArticle();
  check(page.speech.calls.length === 0, 'Missing Kurmancî voice must not silently read in English');
  check(normal(status.textContent).length > 20, 'Missing voice must provide an explanation');
  const voice = page.document.querySelector('[data-reader-voice]');
  voice.value = '0';
  voice.dispatchEvent(new page.window.Event('change'));
  page.window.speakArticle();
  check(page.speech.current && page.speech.current.voice.lang === 'en-US', 'The visitor may explicitly select an installed alternative voice');
  page.window.stopReading();
  voice.value = '';
  voice.dispatchEvent(new page.window.Event('change'));
  page.speech.voices.push({name: 'Kurmancî', lang: 'ku-TR', voiceURI: 'ku'});
  page.speech.listeners.forEach(callback => callback());
  page.window.speakArticle();
  check(page.speech.current && page.speech.current.voice.lang === 'ku-TR', 'A voice loaded after the page must become usable');
  const failed = page.speech.current;
  if (failed.onerror) failed.onerror({error: 'synthesis-failed'});
  check(normal(status.textContent).length > 0, 'Speech engine error must leave visible feedback');
  page.window.stopReading();
  page.dom.window.close();
}

function testControlTransitions() {
  const page = createPage(fixture('tr', `<p>${'A meaningful long scientific paragraph. '.repeat(25)}</p>`));
  const panel = page.document.querySelector('.read-aloud-controls');
  const action = name => panel.querySelector(`[data-action="${name}"]`);
  check(!action('read').disabled && action('pause').disabled, 'Ready controls must allow starting');
  action('read').click();
  check(panel.dataset.readingState === 'reading' && !action('pause').disabled && action('read').disabled, 'Playing controls must expose pause and stop');
  action('pause').click();
  check(panel.dataset.readingState === 'paused' && !action('resume').disabled, 'Paused reading must expose continue');
  const paused = page.speech.calls.length;
  action('resume').click();
  check(panel.dataset.readingState === 'reading' && page.speech.calls.length === paused + 1, 'Continue must restart the retained short passage');
  const rate = panel.querySelector('[data-reader-rate]');
  rate.value = '1.25';
  rate.dispatchEvent(new page.window.Event('change'));
  check(page.speech.current.rate === 1.25, 'Changed speed must apply to the current reading');
  const failed = page.speech.current;
  failed.onerror({error: 'voice-unavailable'});
  check(panel.dataset.readingState === 'idle' && !action('read').disabled, 'An engine error must recover the start control');
  action('read').click();
  page.window.dispatchEvent(new page.window.Event('pagehide'));
  check(panel.dataset.readingState === 'idle', 'Leaving the article must stop speech');
  page.dom.window.close();
}

function testUnsupportedBrowser() {
  const page = createPage(fixture('tr'), [], {unsupported: true});
  const panel = page.document.querySelector('.read-aloud-controls');
  check(panel.querySelector('[data-action="read"]').disabled, 'Unsupported speech must disable playback');
  check(panel.querySelector('[data-reader-voice]').disabled, 'Unsupported speech must disable voice selection');
  check(panel.querySelector('[role="status"]').textContent.includes('desteklemiyor'), 'Unsupported browser must show localized feedback');
  page.window.speakArticle();
  check(page.speech.calls.length === 0, 'Unsupported browser must not attempt synthesis');
  page.dom.window.close();
}

async function testBuiltinKurmanji() {
  const page = createPage(fixture('kmr', `<p>${'Ev mînaka metna zanistî ye. '.repeat(50)}</p>`), [], {unsupported: true, builtin: true});
  const panel = page.document.querySelector('.read-aloud-controls');
  const action = name => panel.querySelector(`[data-action="${name}"]`);
  const voice = panel.querySelector('[data-reader-voice]');
  check(voice.selectedOptions[0].textContent.includes('Kurmancî'), 'Kurmancî must identify the built-in reader when no device voice is available');
  check(!action('read').disabled, 'Built-in Kurmancî must work without the browser speech API');
  check(page.builtin.syntheses.length === 0 && page.builtin.resumes === 0, 'The built-in reader must wait for a user action');
  action('read').click();
  check(page.builtin.resumes >= 1, 'The reading gesture must unlock Web Audio before synthesis awaits');
  await settle();
  check(page.builtin.started.length === 1, 'Built-in synthesized audio must start playing');
  check(page.builtin.buffers[0].sampleRate === 22050 && page.builtin.buffers[0].getChannelData(0)[1] === -0.5, 'Synthesized PCM must be copied to the audio buffer correctly');
  check(page.builtin.syntheses[0].text.length <= 220, 'Built-in speech must retain the bounded article passages');
  check(page.speech.calls.length === 0, 'Built-in Kurmancî must not silently use a device English or Turkish voice');
  const first = page.builtin.started[0];
  first.onended();
  await settle();
  check(page.builtin.started.length === 2, 'The next built-in passage must play after the previous audio ends');
  const pausedAudio = page.builtin.started[1];
  const pausedEnd = pausedAudio.onended;
  const pausedText = page.builtin.syntheses[1].text;
  action('pause').click();
  check(panel.dataset.readingState === 'paused' && pausedAudio.stopped === 1, 'Pause must stop the current built-in audio and retain its passage');
  const synthCount = page.builtin.syntheses.length;
  pausedEnd();
  await settle();
  check(page.builtin.syntheses.length === synthCount, 'A canceled audio end event must not queue another passage');
  action('resume').click();
  await settle();
  check(page.builtin.syntheses.at(-1).text === pausedText, 'Continue must synthesize the retained built-in passage');
  const rate = panel.querySelector('[data-reader-rate]');
  rate.value = '1.25';
  rate.dispatchEvent(new page.window.Event('change'));
  await settle();
  check(page.builtin.syntheses.at(-1).rate === 1.25, 'A speed change must reach the built-in synthesizer');
  check(page.builtin.syntheses.at(-1).text === pausedText, 'A speed change must keep the current passage');
  const stoppedAudio = page.builtin.started.at(-1);
  const stoppedEnd = stoppedAudio.onended;
  action('stop').click();
  const stoppedCount = page.builtin.syntheses.length;
  stoppedEnd();
  await settle();
  check(panel.dataset.readingState === 'idle' && page.builtin.syntheses.length === stoppedCount, 'Stop must ignore stale built-in playback callbacks');
  page.dom.window.close();
}

async function testBuiltinLoadingCancellation() {
  const page = createPage(fixture('kmr'), [], {unsupported: true, builtin: true, deferSynth: true});
  const panel = page.document.querySelector('.read-aloud-controls');
  const action = name => panel.querySelector(`[data-action="${name}"]`);
  action('read').click();
  await settle();
  check(panel.dataset.readingState === 'loading' && page.builtin.pending.length === 1, 'Built-in synthesis must expose loading state');
  check(!action('stop').disabled && !action('pause').disabled, 'Loading synthesis must remain stoppable and pausable');
  action('stop').click();
  page.builtin.pending[0].resolve();
  await settle();
  check(page.builtin.started.length === 0 && panel.dataset.readingState === 'idle', 'A stopped synthesis must never play after its promise resolves');
  page.dom.window.close();
  const pausedPage = createPage(fixture('kmr'), [], {unsupported: true, builtin: true, deferSynth: true});
  const pausedPanel = panelOf(pausedPage);
  actionOf(pausedPage, 'read').click();
  await settle();
  actionOf(pausedPage, 'pause').click();
  pausedPage.builtin.pending[0].resolve();
  await settle();
  check(pausedPage.builtin.started.length === 0 && pausedPanel.dataset.readingState === 'paused', 'Paused synthesis must wait for continue');
  actionOf(pausedPage, 'resume').click();
  await settle();
  check(pausedPage.builtin.started.length === 1, 'Continue must start the retained passage paused during synthesis');
  pausedPage.window.stopReading();
  pausedPage.dom.window.close();
}

async function testBuiltinFailure() {
  const page = createPage(fixture('kmr'), [], {unsupported: true, builtin: true, failSynth: true});
  const panel = page.document.querySelector('.read-aloud-controls');
  const action = name => panel.querySelector(`[data-action="${name}"]`);
  action('read').click();
  await settle();
  check(panel.dataset.readingState === 'idle' && !action('read').disabled, 'A built-in synthesis failure must recover the start control');
  check(normal(panel.querySelector('[role="status"]').textContent).length > 20, 'A built-in synthesis failure must show feedback');
  check(page.builtin.started.length === 0 && page.speech.calls.length === 0, 'A failed built-in reader must not substitute another language');
  page.dom.window.close();
}

function testNativeReadingPosition() {
  const storage = new Map();
  const options = {storage, url: 'https://example.test/publications/PROGRESS/v03/en.html', version: 'v03'};
  const page = createPage(progressFixture(), undefined, options);
  page.window.speakArticle();
  const first = page.speech.current;
  const firstOffset = initialFindings.indexOf('stable');
  first.onboundary({charIndex: firstOffset, name: 'word'});
  page.window.pauseReading();
  check(reader(page.window).getProgress().charOffset === firstOffset, 'Native pause must retain the last word boundary');
  page.window.resumeReading();
  check(page.speech.current.text === initialFindings.slice(firstOffset), 'Native continue must start at the retained word');
  const secondOffset = page.speech.current.text.indexOf('between');
  page.speech.current.onboundary({charIndex: secondOffset, name: 'word'});
  page.window.pauseReading();
  const absoluteOffset = firstOffset + secondOffset;
  check(reader(page.window).getProgress().charOffset === absoluteOffset, 'A boundary in resumed speech must retain its absolute article position');
  page.window.resumeReading();
  page.speech.current.onend({});
  const savedPassage = page.speech.current.text;
  const savedOffset = savedPassage.indexOf('context');
  page.speech.current.onboundary({charIndex: savedOffset, name: 'word'});
  page.window.pauseReading();
  check(reader(page.window).getProgress().index === 1, 'A saved reading position must retain its passage index');
  page.window.stopReading();
  const storageKey = reader(page.window).getProgress().storageKey;
  check(storage.has(storageKey), 'Stopping must preserve the reading bookmark');
  check(!actionOf(page, 'resume').disabled, 'A stopped bookmarked article must offer continue');
  page.dom.window.close();

  const restored = createPage(progressFixture(), undefined, options);
  check(restored.speech.calls.length === 0, 'Restoring a bookmark must never autoplay');
  check(!actionOf(restored, 'resume').disabled, 'A saved reading position must offer continue after reload');
  actionOf(restored, 'resume').click();
  check(restored.speech.current.text === savedPassage.slice(savedOffset), 'Reloaded native speech must continue from its saved passage and word');
  const staleBoundary = restored.speech.current.onboundary;
  actionOf(restored, 'restart').click();
  check(restored.speech.current.text === initialFindings, 'Restart must begin with the first article passage');
  const restartedRecord = storage.has(storageKey) ? JSON.parse(storage.get(storageKey)) : null;
  check(!restartedRecord || restartedRecord.index === 0 && restartedRecord.charOffset === 0 && restartedRecord.audioOffset === 0, 'Restart must replace the previous saved position with the article beginning');
  const restartedReload = createPage(progressFixture(), undefined, {...options, storage: new Map(storage)});
  check(restartedReload.speech.calls.length === 0, 'A restarted bookmark must not autoplay on reload');
  restartedReload.window.speakArticle();
  check(restartedReload.speech.current.text === initialFindings, 'Reload after restart must start from the article beginning');
  restartedReload.dom.window.close();
  staleBoundary({charIndex: 40, name: 'word'});
  check(reader(restored.window).getProgress().charOffset === 0, 'A stale native boundary must not overwrite a restarted position');
  let segments = 0;
  while (panelOf(restored).dataset.readingState === 'reading' && segments++ < 30) restored.speech.current.onend({});
  check(segments < 30 && panelOf(restored).dataset.readingState === 'idle', 'The complete article must finish normally');
  check(!storage.has(storageKey), 'A completed article must clear its bookmark');
  restored.dom.window.close();
}

function testBookmarkIsolationAndFailure() {
  const storage = new Map();
  const options = {storage, url: 'https://example.test/publications/PROGRESS/v03/en.html', version: 'v03'};
  const seed = createPage(progressFixture(), undefined, options);
  seed.window.speakArticle();
  seed.speech.current.onboundary({charIndex: initialFindings.indexOf('stable'), name: 'word'});
  seed.window.pauseReading();
  const key = reader(seed.window).getProgress().storageKey;
  const record = storage.get(key);
  check(Boolean(record), 'A progress fixture must produce a saved reading record');
  seed.dom.window.close();
  const cases = [
    {markup: progressFixture(), overrides: {url: 'https://example.test/publications/OTHER/v03/en.html'}},
    {markup: progressFixture('tr'), overrides: {}},
    {markup: progressFixture(), overrides: {version: 'v04'}},
    {markup: progressFixture().replace('Opening findings', 'Changed findings'), overrides: {}}
  ];
  for (const entry of cases) {
    const page = createPage(entry.markup, undefined, {...options, storage: new Map([[key, record]]), ...entry.overrides});
    const progress = reader(page.window).getProgress();
    check(progress.index === 0 && progress.charOffset === 0 && progress.audioOffset === 0, 'A bookmark must not cross article, language, version or content boundaries');
    check(page.speech.calls.length === 0, 'An ignored bookmark must not cause autoplay');
    page.dom.window.close();
  }
  const parsed = JSON.parse(record);
  for (const corrupt of ['{broken JSON', JSON.stringify({...parsed, fingerprint: 'obsolete content'}), JSON.stringify({...parsed, index: -1}), JSON.stringify({...parsed, charOffset: 1e12})]) {
    const page = createPage(progressFixture(), undefined, {...options, storage: new Map([[key, corrupt]])});
    page.window.speakArticle();
    check(page.speech.current.text === initialFindings, 'Corrupt or stale saved positions must safely start at the beginning');
    page.dom.window.close();
  }
  const blocked = createPage(progressFixture(), undefined, {blockedStorage: true});
  blocked.window.speakArticle();
  blocked.speech.current.onboundary({charIndex: initialFindings.indexOf('stable'), name: 'word'});
  blocked.window.pauseReading();
  blocked.window.resumeReading();
  check(blocked.speech.current.text === initialFindings.slice(initialFindings.indexOf('stable')), 'Blocked storage must not break in-memory pause and continue');
  blocked.dom.window.close();
}

async function testBuiltinExactReadingPosition() {
  const storage = new Map();
  const options = {storage, url: 'https://example.test/publications/PROGRESS/v03/ku.html', version: 'v03', unsupported: true, builtin: true, audioLength: 220500, scaleDuration: true};
  const page = createPage(progressFixture('kmr'), [], options);
  page.window.speakArticle();
  await settle();
  page.builtin.currentTime = 3.25;
  page.window.pauseReading();
  check(Math.abs(reader(page.window).getProgress().audioOffset - 3.25) < 1e-6, 'Built-in pause must record the exact elapsed audio offset');
  const synthesisCount = page.builtin.syntheses.length;
  page.window.resumeReading();
  await settle();
  check(page.builtin.syntheses.length === synthesisCount, 'Built-in continue must reuse the retained audio buffer');
  check(Math.abs(page.builtin.started.at(-1).startArgs[1] - 3.25) < 1e-6, 'Built-in continue must start at the exact paused sample time');
  page.builtin.currentTime = 4.25;
  page.window.dispatchEvent(new page.window.Event('pagehide'));
  check(Math.abs(reader(page.window).getProgress().audioOffset - 4.25) < 1e-6, 'Leaving the article must include elapsed audio since the last continue');
  page.dom.window.close();

  const restored = createPage(progressFixture('kmr'), [], options);
  check(restored.builtin.started.length === 0 && restored.builtin.syntheses.length === 0, 'A built-in bookmark must restore without synthesis or autoplay');
  actionOf(restored, 'resume').click();
  await settle();
  check(Math.abs(restored.builtin.started.at(-1).startArgs[1] - 4.25) < 1e-6, 'Reloaded built-in audio must start at its saved offset');
  restored.builtin.currentTime = 1.25;
  restored.window.pauseReading();
  const beforeRate = reader(restored.window).getProgress().audioOffset;
  const rate = panelOf(restored).querySelector('[data-reader-rate]');
  rate.value = '1.25'; rate.dispatchEvent(new restored.window.Event('change'));
  restored.window.resumeReading();
  await settle();
  const audio = restored.builtin.started.at(-1);
  check(restored.builtin.syntheses.at(-1).rate === 1.25, 'Restored audio must apply a newly selected speed');
  check(Math.abs(audio.startArgs[1] / audio.buffer.duration - beforeRate / 10) < 0.002, 'Changing speed must preserve the relative place within the current audio passage');
  restored.window.stopReading();
  restored.dom.window.close();
}

function testScreenTap() {
  const page = createPage(progressFixture());
  const target = page.document.querySelector('#findings');
  check(page.speech.calls.length === 0, 'Article speech must wait for a visitor action');
  page.window.speakArticle();
  tap(page, target);
  check(panelOf(page).dataset.readingState === 'paused', 'Tapping article text must pause active reading');
  tap(page, target);
  check(panelOf(page).dataset.readingState === 'reading', 'Tapping article text again must continue paused reading');
  page.dom.window.close();

  const ignoredCases = ['link', 'button', 'input', 'nav', 'panel', 'selection', 'drag', 'scroll', 'double'];
  for (const name of ignoredCases) {
    const current = createPage(progressFixture());
    const article = current.document.querySelector('#findings');
    let ignoredTarget = article;
    if (name === 'link') {
      const link = current.document.createElement('a'); link.href = '#source';
      ignoredTarget = current.document.createElement('span'); ignoredTarget.textContent = 'Scientific source';
      link.appendChild(ignoredTarget); current.document.querySelector('main').appendChild(link);
    } else if (name === 'button' || name === 'input') {
      ignoredTarget = current.document.createElement(name);
      current.document.querySelector('main').appendChild(ignoredTarget);
    } else if (name === 'nav') ignoredTarget = current.document.querySelector('nav');
    else if (name === 'panel') ignoredTarget = panelOf(current).querySelector('h2');
    else if (name === 'selection') {
      const range = current.document.createRange(); range.selectNodeContents(article);
      current.window.getSelection().addRange(range);
    }
    current.window.speakArticle();
    tap(current, ignoredTarget, {drag: name === 'drag', scroll: name === 'scroll', detail: name === 'double' ? 2 : 1});
    check(panelOf(current).dataset.readingState === 'reading', `Screen reading toggle must ignore ${name} interactions`);
    current.dom.window.close();
  }
}

async function testScreenTapWhileLoading() {
  const page = createPage(progressFixture('kmr'), [], {unsupported: true, builtin: true, deferSynth: true});
  const target = page.document.querySelector('#findings');
  page.window.speakArticle();
  await settle();
  tap(page, target);
  check(panelOf(page).dataset.readingState === 'paused', 'Screen tap must pause a loading built-in passage');
  page.builtin.pending[0].resolve();
  await settle();
  check(page.builtin.started.length === 0, 'A screen-paused synthesis must not play when a stale promise resolves');
  tap(page, target);
  await settle();
  check(panelOf(page).dataset.readingState === 'reading' && page.builtin.started.length === 1, 'Screen tap must continue the loading passage after pause');
  page.window.stopReading();
  page.dom.window.close();
}

function testUnavailableVoiceDuringReading() {
  const storage = new Map();
  const page = createPage(progressFixture('kmr'), [{name: 'English', lang: 'en-US', voiceURI: 'test-en'}], {storage});
  const voice = panelOf(page).querySelector('[data-reader-voice]');
  voice.value = '0'; voice.dispatchEvent(new page.window.Event('change'));
  page.window.speakArticle();
  const offset = initialFindings.indexOf('stable');
  page.speech.current.onboundary({charIndex: offset, name: 'word'});
  const cancels = page.speech.cancels;
  const staleEnd = page.speech.current.onend;
  voice.value = ''; voice.dispatchEvent(new page.window.Event('change'));
  const progress = reader(page.window).getProgress();
  check(progress.mode === 'idle' && page.speech.cancels > cancels, 'Selecting an unavailable voice must stop audio and leave a truthful idle state');
  check(progress.charOffset === offset && storage.has(progress.storageKey), 'An unavailable voice must preserve the current reading bookmark');
  check(actionOf(page, 'read').disabled && actionOf(page, 'resume').disabled, 'Playback must remain disabled until an available voice is selected');
  const spoken = page.speech.calls.length;
  staleEnd({});
  check(page.speech.calls.length === spoken, 'A stopped voice callback must not resume an unavailable selection');
  voice.value = '0'; voice.dispatchEvent(new page.window.Event('change'));
  check(!actionOf(page, 'resume').disabled && page.speech.calls.length === spoken, 'Choosing an available voice must enable continue without autoplay');
  actionOf(page, 'resume').click();
  check(page.speech.current.text === initialFindings.slice(offset), 'Continue after restoring a voice must retain the previous word position');
  page.window.stopReading();
  page.dom.window.close();
}

async function main() {
  testExtraction();
  testSectionNames();
  testChunks();
  testSpeech();
  testControlsAndMissingVoice();
  testControlTransitions();
  testUnsupportedBrowser();
  await testBuiltinKurmanji();
  await testBuiltinLoadingCancellation();
  await testBuiltinFailure();
  testNativeReadingPosition();
  testBookmarkIsolationAndFailure();
  await testBuiltinExactReadingPosition();
  testScreenTap();
  await testScreenTapWhileLoading();
  testUnavailableVoiceDuringReading();
  if (!process.argv.includes('--behavior-only')) testCatalog();
  console.log(`PASS: ${checks} read-aloud assertions; simulated speech only.`);
}

main().catch(error => { for (const page of openPages) page.window.close(); console.error(error); process.exitCode = 1; });
