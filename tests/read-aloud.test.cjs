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
function check(condition, message) { checks += 1; assert.ok(condition, message); }

function createPage(markup, voices = [
  {name: 'English', lang: 'en-US', voiceURI: 'test-en', default: true},
  {name: 'Türkçe', lang: 'tr-TR', voiceURI: 'test-tr'},
  {name: 'Kurmancî', lang: 'ku-TR', voiceURI: 'test-ku'}
], options = {}) {
  const dom = new JSDOM(markup, {url: 'https://example.test/publications/test/en.html', runScripts: 'outside-only', pretendToBeVisual: true});
  const window = dom.window;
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
  window.eval(moduleText);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return {dom, window, speech, document: window.document};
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
    page.window.pauseReading();
    page.window.resumeReading();
    check(page.speech.calls.length >= stoppedCount + 1, `${lang}: resume lost the reading`);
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

function main() {
  testExtraction();
  testSectionNames();
  testChunks();
  testSpeech();
  testControlsAndMissingVoice();
  testControlTransitions();
  testUnsupportedBrowser();
  if (!process.argv.includes('--behavior-only')) testCatalog();
  console.log(`PASS: ${checks} read-aloud assertions; simulated speech only.`);
}

main();
