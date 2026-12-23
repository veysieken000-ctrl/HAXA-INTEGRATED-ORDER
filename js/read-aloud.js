/* Shared article reader. Uses the site's existing browser speech system. */
(function () {
  'use strict';
  if (window.ZanistarastReader) return;
  const readerURL = document.currentScript && document.currentScript.src || new URL('../../../js/read-aloud.js', document.baseURI).href;
  const builtinURL = new URL('kurmanji-reader.js', readerURL).href;
  const builtinValue = '__kurmanji__';
  const builtinVoice = { builtin: true, name: 'Kurmancî', lang: 'kmr' };
  const copy = {
    en: {
      title: 'Read aloud', play: 'Read full text', pause: 'Pause', resume: 'Continue', stop: 'Stop',
      voice: 'Voice', speed: 'Speed', automatic: 'Automatic (English)', choose: 'Choose a voice',
      ready: 'Reads the article text; references, navigation and publication details are skipped.',
      unavailable: 'Read aloud is unavailable in this browser.', empty: 'No readable article text was found.',
      voicesLoading: 'Waiting for the device’s voices.',
      builtin: 'Kurmancî (site voice)', builtinReady: 'Kurmancî can be read with the site voice. The voice package downloads on first use.',
      preparing: 'Preparing the Kurmancî voice…',
      noVoice: 'No English voice is available. Choose another installed voice; pronunciation may differ.',
      reading: 'Reading', paused: 'Paused. Continue resumes from the current passage.', done: 'Reading complete.',
      stopped: 'Reading stopped.', failed: 'Reading could not continue. Check the selected voice and try again.'
    },
    tr: {
      title: 'Sesli okuma', play: 'Tam metni oku', pause: 'Duraklat', resume: 'Devam et', stop: 'Durdur',
      voice: 'Ses', speed: 'Hız', automatic: 'Otomatik (Türkçe)', choose: 'Ses seçin',
      ready: 'Makale metnini okur; kaynakça, menüler ve yayın bilgileri atlanır.',
      unavailable: 'Bu tarayıcı sesli okumayı desteklemiyor.', empty: 'Okunacak makale metni bulunamadı.',
      voicesLoading: 'Cihazın sesleri bekleniyor.',
      builtin: 'Kurmancî (site sesi)', builtinReady: 'Kurmancî, site sesiyle okunabilir. Ses paketi ilk kullanımda indirilir.',
      preparing: 'Kurmancî sesi hazırlanıyor…',
      noVoice: 'Türkçe ses bulunamadı. Yüklü başka bir ses seçebilirsiniz; telaffuz farklı olabilir.',
      reading: 'Okunuyor', paused: 'Duraklatıldı. Devam ettiğinizde mevcut parça yeniden başlar.', done: 'Okuma tamamlandı.',
      stopped: 'Okuma durduruldu.', failed: 'Okuma sürdürülemedi. Seçilen sesi kontrol edip yeniden deneyin.'
    },
    kmr: {
      title: 'Xwendina bi deng', play: 'Hemû metnê bixwîne', pause: 'Rawestîne', resume: 'Berdewam bike', stop: 'Bisekinîne',
      voice: 'Deng', speed: 'Lez', automatic: 'Bixweber (Kurmancî)', choose: 'Dengekî hilbijêre',
      ready: 'Metna gotarê dixwîne; çavkanî, menû û agahiyên weşanê derbas dike.',
      unavailable: 'Ev gerok xwendina bi deng piştgirî nake.', empty: 'Metna gotarê ya xwendinê nehat dîtin.',
      voicesLoading: 'Li bendê dengên amûrê ye.',
      builtin: 'Kurmancî (dengê malperê)', builtinReady: 'Kurmancî bi dengê malperê tê xwendin. Pakêta dengê di bikaranîna yekem de tê daxistin.',
      preparing: 'Dengê Kurmancî tê amadekirin…',
      noVoice: 'Dengê Kurmancî nehat dîtin. Hûn dikarin dengekî din ê sazkirî hilbijêrin; bilêvkirin dikare cuda be.',
      reading: 'Tê xwendin', paused: 'Rawestiyaye. Bi berdewamkirinê beşa niha ji nû ve dest pê dike.', done: 'Xwendin temam bû.',
      stopped: 'Xwendin sekinî.', failed: 'Xwendin berdewam nekir. Dengê hilbijartî kontrol bikin û dîsa biceribînin.'
    }
  };
  const skippedHeadings = new Set([
    'references', 'bibliography', 'kaynakça', 'kaynaklar', 'çavkanî', 'jêder',
    'references and scope of use', 'kaynaklar ve kullanılan kapsam', 'çavkanî û qada bikaranînê',
    'declarations', 'declaration', 'statements', 'statements and declarations', 'beyanlar', 'beyan', 'daxuyanî', 'beyan û ragihandin',
    'acknowledgment of assistance', 'acknowledgement of assistance', 'yapay zekâ desteği', 'ragihandina alîkariyê',
    'assistance and responsibility', 'yardım ve sorumluluk açıklaması', 'alîkarî û berpirsiyarî',
    'research and contribution statement', 'araştırma ve katkı beyanı', 'daxuyaniya lêkolîn û beşdariyê',
    'contribution and data statement', 'katkı ve veri açıklaması', 'beyana beşdarî û daneyan',
    'ai assistance', 'alîkariya îstîxbarata çêkirî', 'assistance and responsibility statement',
    'daxuyaniya alîkarî û berpirsiyariyê', 'methods statement on ai assistance', 'yöntemde yapay zekâ desteği',
    'piştgiriya hişmendiya çêkirî di rêbazê de', 'research assistance', 'araştırma desteği', 'piştgiriya lêkolînê',
    'beyana vekolînê û beşdariyê', 'assistance statement', 'katkı beyanı', 'daxuyaniya alîkariyê',
    'daxuyaniya beşdariyê', 'daxuyaniya lêkolîn û amadekirinê', 'data statement', 'veri beyanı', 'daxuyaniya daneyan'
  ]);
  const excluded = [
    'script', 'style', 'noscript', 'template', 'nav', 'footer', 'aside', 'button', 'input', 'select', 'textarea',
    '[hidden]', '[aria-hidden="true"]', '[data-read-aloud-skip]', '[data-read-aloud="skip"]',
    '.read-aloud-controls', '.publication-nav', '.publication-note', '.publication-meta', '.notice', '.meta',
    '.version', '.date', '.downloads', '.files', '.actions', '.toc', '#TOC', '.footnotes', '[role="doc-endnotes"]',
    '[role="doc-noteref"]', '.footnote-ref', '.references', '#refs', '[role="doc-bibliography"]',
    'annotation', 'annotation-xml', '.katex-html'
  ].join(',');
  const blockTags = /^(P|DIV|SECTION|ARTICLE|MAIN|HEADER|LI|DT|DD|TD|TH|CAPTION|FIGCAPTION|BLOCKQUOTE|PRE|TR)$/;
  const state = { mode: 'idle', token: 0, chunks: [], index: 0, utterance: null, voices: [], ui: null, language: 'tr', rate: 0.95,
    audioContext: null, audioSource: null, synth: null, synthPromise: null };

  function headingKey(text) {
    return text.normalize('NFC').toLowerCase().replace(/\u0307/g, '').trim()
      .replace(/^(?:\d+(?:\.\d+)*[.)]?|[ivxlcdm]+[.)])\s*/i, '')
      .replace(/[\s:;.]+$/g, '').replace(/\s+/g, ' ');
  }
  function extractText(doc) {
    doc = doc || document;
    const source = doc.querySelector('[data-read-aloud-content], #full-text, main.manuscript, .manuscript, main, article') || doc.body;
    if (!source) return '';
    const root = source.cloneNode(true);
    // Preserve CSS visibility when extracting from a detached clone.
    const originalCandidates = source.querySelectorAll('[style], [class]');
    const clonedCandidates = root.querySelectorAll('[style], [class]');
    originalCandidates.forEach((node, index) => {
      if (node.matches(excluded)) return;
      const style = doc.defaultView ? doc.defaultView.getComputedStyle(node) : node.style;
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') {
        clonedCandidates[index].setAttribute('data-read-aloud-skip', '');
      }
    });
    root.querySelectorAll(excluded).forEach(node => node.remove());
    root.querySelectorAll('p').forEach(node => {
      const text = node.textContent.trim();
      if (/^(?:ORCID\s*:|(?:https?:\/\/)?orcid\.org\/|DOI\s*:|Keywords\s*:|Anahtar\s+(?:kelimeler|sözcükler)\s*:|Peyvên\s+sereke\s*:)/iu.test(text)) node.remove();
    });
    const blocks = [];
    let pending = '';
    let skippedRank = 0;
    function flush() {
      const text = pending.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
      if (text) blocks.push(text);
      pending = '';
    }
    function visit(node) {
      if (node.nodeType === 3) {
        if (!skippedRank) pending += node.nodeValue;
        return;
      }
      if (node.nodeType !== 1) return;
      const heading = /^H([1-6])$/.exec(node.tagName);
      if (heading) {
        flush();
        const rank = Number(heading[1]);
        if (skippedRank && rank <= skippedRank) skippedRank = 0;
        if (skippedHeadings.has(headingKey(node.textContent))) skippedRank = skippedRank || rank;
        if (!skippedRank) blocks.push(node.textContent.replace(/\s+/g, ' ').trim());
        return;
      }
      const boundary = blockTags.test(node.tagName);
      if (boundary) flush();
      if (node.tagName === 'BR') pending += ' ';
      else if (node.tagName === 'IMG') {
        if (!skippedRank && node.alt) pending += ' ' + node.alt + ' ';
      } else if (node.tagName.toLowerCase() === 'math') {
        if (!skippedRank) pending += ' ' + (node.getAttribute('aria-label') || node.textContent) + ' ';
      } else Array.from(node.childNodes).forEach(visit);
      if (boundary) flush();
    }
    visit(root);
    flush();
    return blocks.filter(Boolean).join('\n\n');
  }
  function splitText(text, limit) {
    const max = limit || 220;
    const chunks = [];
    text.split(/\n+/).filter(Boolean).forEach(paragraph => {
      let remaining = paragraph.trim();
      while (remaining.length > max) {
        const sample = remaining.slice(0, max + 1);
        const sentences = Array.from(sample.matchAll(/[.!?;:]\s+/g));
        const last = sentences.length ? sentences[sentences.length - 1].index + 1 : -1;
        let cut = last > max / 3 ? last : sample.lastIndexOf(' ');
        if (cut < 1) cut = max;
        if (/[\uD800-\uDBFF]/.test(remaining.charAt(cut - 1))) cut -= 1;
        chunks.push(remaining.slice(0, cut).trim());
        remaining = remaining.slice(cut).trim();
      }
      if (remaining) chunks.push(remaining);
    });
    return chunks;
  }
  function languageOf(doc) {
    doc = doc || document;
    const language = (doc.documentElement.lang || 'tr').toLowerCase();
    if (/^(kmr|ku)(-|$)/.test(language)) return 'kmr';
    return language.startsWith('en') ? 'en' : 'tr';
  }
  function nativeVoice(voices, language) {
    return voices.find(voice => {
      const lang = voice.lang.toLowerCase().split(/[-_]/)[0];
      return language === 'kmr' ? lang === 'kmr' || lang === 'ku' : lang === language;
    }) || null;
  }
  function selectedVoice() {
    if (!state.ui) return nativeVoice(state.voices, state.language);
    const value = state.ui.voice.value;
    if (value === builtinValue) return builtinSupported() ? builtinVoice : null;
    if (value !== '') return state.voices[Number(value)] || null;
    return nativeVoice(state.voices, state.language) || (builtinSupported() ? builtinVoice : null);
  }
  function supported() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
  function builtinSupported() {
    return state.language === 'kmr' && Boolean(window.AudioContext || window.webkitAudioContext) &&
      typeof window.Worker === 'function' && typeof window.WebAssembly === 'object';
  }
  function message(text) { if (state.ui) state.ui.status.textContent = text; }
  function updateButtons() {
    if (!state.ui) return;
    const active = state.mode === 'reading' || state.mode === 'loading' || state.mode === 'paused';
    state.ui.play.disabled = !selectedVoice() || active;
    state.ui.pause.disabled = state.mode !== 'reading' && state.mode !== 'loading';
    state.ui.resume.disabled = state.mode !== 'paused';
    state.ui.stop.disabled = !active;
    state.ui.panel.setAttribute('data-reading-state', state.mode);
  }
  function refreshVoices() {
    if (!state.ui) return;
    const previous = selectedVoice();
    const explicitBuiltin = state.ui.voice.value === builtinValue;
    state.voices = supported() ? window.speechSynthesis.getVoices() : [];
    const native = nativeVoice(state.voices, state.language);
    const labels = copy[state.language];
    state.ui.voice.replaceChildren();
    const automatic = document.createElement('option');
    automatic.value = '';
    automatic.textContent = native ? labels.automatic : builtinSupported() ? labels.builtin : labels.choose;
    state.ui.voice.appendChild(automatic);
    if (builtinSupported() && native) {
      const option = document.createElement('option');
      option.value = builtinValue; option.textContent = labels.builtin;
      state.ui.voice.appendChild(option);
    }
    state.voices.forEach((voice, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = voice.name + ' (' + voice.lang + ')';
      state.ui.voice.appendChild(option);
    });
    if (explicitBuiltin && builtinSupported() && native) state.ui.voice.value = builtinValue;
    else if (previous && !previous.builtin && state.ui.voice.dataset.explicit === 'true') {
      const found = state.voices.findIndex(voice => voice.voiceURI === previous.voiceURI);
      if (found >= 0) state.ui.voice.value = String(found);
    }
    state.ui.voiceNote.textContent = selectedVoice() && selectedVoice().builtin ? labels.builtinReady : native ? '' : state.voices.length ? labels.noVoice : labels.voicesLoading;
    updateButtons();
  }
  function invalidate() {
    state.token += 1;
    if (supported()) window.speechSynthesis.cancel();
    if (state.audioSource) {
      state.audioSource.onended = null;
      try { state.audioSource.stop(); } catch (_) { /* Already ended. */ }
      state.audioSource = null;
    }
    state.utterance = null;
  }
  function activateVoice(voice) {
    if (voice && voice.builtin) {
      if (!state.audioContext) state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      // Resume within the button gesture, before the first voice-package download.
      const token = state.token;
      const resumed = state.audioContext.resume();
      if (resumed && resumed.catch) resumed.catch(function () {
        if (token === state.token && (state.mode === 'reading' || state.mode === 'loading')) {
          invalidate(); state.mode = 'idle'; message(copy[state.language].failed); updateButtons();
        }
      });
    } else if (supported()) window.speechSynthesis.resume();
  }
  function loadBuiltin() {
    if (state.synth) return Promise.resolve(state.synth);
    if (!state.synthPromise) {
      const modulePromise = window.ZanistarastKurmanci ? Promise.resolve(window.ZanistarastKurmanci) : import(builtinURL);
      state.synthPromise = modulePromise.then(function (module) {
        state.synth = new module.KurmanjiSynth();
        return state.synth;
      }).catch(function (error) { state.synthPromise = null; throw error; });
    }
    return state.synthPromise;
  }
  function speakBuiltin(token) {
    const labels = copy[state.language];
    const passage = state.chunks[state.index];
    state.mode = 'loading'; message(labels.preparing); updateButtons();
    loadBuiltin().then(function (synth) {
      if (token !== state.token || state.mode !== 'loading') return null;
      return synth.synthesize(passage, state.rate);
    }).then(function (result) {
      if (!result || token !== state.token || state.mode !== 'loading') return;
      if (!result.samples || !result.samples.length || !Number.isFinite(result.sampleRate) || result.sampleRate < 8000) throw new Error('Empty Kurmancî audio');
      const context = state.audioContext;
      const buffer = context.createBuffer(1, result.samples.length, result.sampleRate);
      buffer.getChannelData(0).set(result.samples);
      const source = context.createBufferSource();
      source.buffer = buffer; source.connect(context.destination);
      state.audioSource = source; state.mode = 'reading';
      source.onended = function () {
        if (token !== state.token || state.mode !== 'reading' || state.audioSource !== source) return;
        state.audioSource = null; state.index += 1; speakNext();
      };
      message(labels.reading + ' · ' + (state.index + 1) + ' / ' + state.chunks.length);
      updateButtons(); source.start();
    }).catch(function () {
      if (token !== state.token) return;
      invalidate(); state.mode = 'idle'; message(labels.failed); updateButtons();
    });
  }
  function speakNext() {
    if (state.mode !== 'reading') return;
    const labels = copy[state.language];
    if (state.index >= state.chunks.length) {
      state.mode = 'idle'; state.utterance = null;
      message(labels.done); updateButtons(); return;
    }
    const voice = selectedVoice();
    if (!voice) {
      invalidate(); state.mode = 'idle';
      message(labels.noVoice); updateButtons(); return;
    }
    const token = state.token;
    if (voice.builtin) { speakBuiltin(token); return; }
    const utterance = new window.SpeechSynthesisUtterance(state.chunks[state.index]);
    state.utterance = utterance;
    utterance.voice = voice;
    utterance.lang = voice.lang || {en: 'en-US', tr: 'tr-TR', kmr: 'kmr'}[state.language];
    utterance.rate = state.rate;
    utterance.pitch = 1;
    utterance.onend = function () {
      if (token !== state.token || state.mode !== 'reading') return;
      state.index += 1; speakNext();
    };
    utterance.onerror = function () {
      if (token !== state.token) return;
      invalidate(); state.mode = 'idle';
      message(labels.failed); updateButtons();
    };
    message(labels.reading + ' · ' + (state.index + 1) + ' / ' + state.chunks.length);
    try { window.speechSynthesis.speak(utterance); }
    catch (_) { utterance.onerror(); }
  }
  function speakArticle() {
    if (!supported() && !builtinSupported()) { message(copy[state.language].unavailable); return; }
    if (!selectedVoice()) { message(copy[state.language].noVoice); return; }
    invalidate();
    state.chunks = splitText(extractText(document)); state.index = 0;
    if (!state.chunks.length) { state.mode = 'idle'; message(copy[state.language].empty); updateButtons(); return; }
    state.mode = 'reading';
    try { activateVoice(selectedVoice()); updateButtons(); speakNext(); }
    catch (_) { invalidate(); state.mode = 'idle'; message(copy[state.language].failed); updateButtons(); }
  }
  function pauseReading() {
    if (state.mode !== 'reading' && state.mode !== 'loading') return;
    // Android engines do not consistently implement pause; retain the current short passage.
    invalidate(); state.mode = 'paused';
    message(copy[state.language].paused); updateButtons();
  }
  function resumeReading() {
    if (state.mode !== 'paused') return;
    state.mode = 'reading'; activateVoice(selectedVoice()); updateButtons(); speakNext();
  }
  function stopReading() {
    invalidate(); state.mode = 'idle'; state.chunks = []; state.index = 0;
    message(copy[state.language].stopped); updateButtons();
  }
  function restartCurrent() {
    const mode = state.mode;
    if (mode !== 'reading' && mode !== 'loading' && mode !== 'paused') return;
    invalidate();
    if (mode !== 'paused') { state.mode = 'reading'; activateVoice(selectedVoice()); speakNext(); }
  }
  function mount() {
    if (document.querySelector('.read-aloud-controls')) return;
    state.language = languageOf(document);
    const labels = copy[state.language];
    const panel = document.createElement('section');
    panel.className = 'read-aloud-controls'; panel.setAttribute('aria-label', labels.title);
    panel.lang = state.language; panel.setAttribute('data-read-aloud-skip', '');
    const title = document.createElement('h2'); title.textContent = labels.title; panel.appendChild(title);
    const row = document.createElement('div'); row.className = 'read-aloud-buttons';
    const ui = { panel: panel };
    [['play', speakArticle], ['pause', pauseReading], ['resume', resumeReading], ['stop', stopReading]].forEach(pair => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = labels[pair[0]];
      button.dataset.action = pair[0] === 'play' ? 'read' : pair[0];
      button.addEventListener('click', function () {
        try {
          if (navigator.vibrate && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) navigator.vibrate(12);
        } catch (_) { /* Tactile feedback is optional. */ }
        pair[1]();
      });
      ui[pair[0]] = button; row.appendChild(button);
    });
    panel.appendChild(row);
    const settings = document.createElement('div'); settings.className = 'read-aloud-settings';
    [['voice', labels.voice], ['speed', labels.speed]].forEach(pair => {
      const label = document.createElement('label'); label.textContent = pair[1] + ' ';
      const select = document.createElement('select'); select.dataset.setting = pair[0]; select.setAttribute(pair[0] === 'voice' ? 'data-reader-voice' : 'data-reader-rate', '');
      label.appendChild(select); settings.appendChild(label); ui[pair[0]] = select;
    });
    [0.75, 0.95, 1, 1.25, 1.5].forEach(rate => {
      const option = document.createElement('option'); option.value = String(rate);
      option.textContent = String(rate) + '×'; option.selected = rate === state.rate; ui.speed.appendChild(option);
    });
    ui.speed.addEventListener('change', function () { state.rate = Number(ui.speed.value); restartCurrent(); });
    ui.voice.addEventListener('change', function () {
      ui.voice.dataset.explicit = ui.voice.value ? 'true' : 'false'; restartCurrent(); updateButtons();
      const voice = selectedVoice(); ui.voiceNote.textContent = voice && voice.builtin ? labels.builtinReady : '';
    });
    panel.appendChild(settings);
    ui.voiceNote = document.createElement('p'); ui.voiceNote.className = 'read-aloud-voice-note'; panel.appendChild(ui.voiceNote);
    ui.status = document.createElement('p'); ui.status.className = 'read-aloud-status';
    ui.status.setAttribute('role', 'status'); ui.status.setAttribute('aria-live', 'polite');
    ui.status.textContent = supported() || builtinSupported() ? labels.ready : labels.unavailable; panel.appendChild(ui.status);
    state.ui = ui;
    const content = document.querySelector('[data-read-aloud-content], #full-text, main.manuscript, .manuscript, main, article');
    if (content) content.insertBefore(panel, content.firstChild);
    else {
      const titleBlock = document.querySelector('#title-block-header, body > h1');
      if (titleBlock) titleBlock.insertAdjacentElement('beforebegin', panel);
      else document.body.insertBefore(panel, document.body.firstChild);
    }
    refreshVoices();
    if (supported()) window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    else if (!builtinSupported()) { ui.voice.disabled = true; ui.speed.disabled = true; }
    updateButtons();
  }
  window.ZanistarastReader = { extractText: extractText, splitText: splitText, languageOf: languageOf, nativeVoice: nativeVoice, mount: mount };
  window.speakArticle = speakArticle;
  window.pauseReading = pauseReading;
  window.resumeReading = resumeReading;
  window.stopReading = stopReading;
  window.addEventListener('pagehide', function () {
    stopReading();
    if (state.synth) state.synth.destroy();
    state.synth = null; state.synthPromise = null;
    if (state.audioContext && typeof state.audioContext.close === 'function') state.audioContext.close();
    state.audioContext = null;
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
}());
