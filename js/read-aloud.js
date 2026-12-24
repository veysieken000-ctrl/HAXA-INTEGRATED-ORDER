/* Shared article reader. Uses the site's existing browser speech system. */
(function () {
  'use strict';
  if (window.ZanistarastReader) return;
  const readerURL = document.currentScript && document.currentScript.src || new URL('../../../js/read-aloud.js', document.baseURI).href;
  const builtinURL = new URL('kurmanji-reader.js?v=20261224-1', readerURL).href;
  const builtinValue = '__kurmanji__';
  const builtinVoices = {
    en: { builtin: true, name: 'English male', lang: 'en' },
    tr: { builtin: true, name: 'Türkçe erkek', lang: 'tr' },
    kmr: { builtin: true, name: 'Kurmancî nêr', lang: 'kmr' }
  };
  const copy = {
    en: {
      title: 'Read aloud', play: 'Read full text', pause: 'Pause', resume: 'Continue from last position', stop: 'Stop', restart: 'Restart from beginning',
      storageUnavailable: 'This browser cannot save your position after closing the page. You can continue while this page stays open.',
      saved: 'A reading position is saved. Continue there or restart from the beginning.', tap: 'Tap the page to pause or continue. Your position is saved on this device.',
      pausedWord: 'Paused. Continue resumes at the last reported word.', pausedAudio: 'Paused. Continue resumes at the same audio position.',
      voice: 'Voice', speed: 'Speed', automatic: 'Male (English · device)', device: 'Device voice (English)', choose: 'Choose a voice',
      ready: 'Reads the article text; references, navigation and publication details are skipped.',
      unavailable: 'Read aloud is unavailable in this browser.', empty: 'No readable article text was found.',
      voicesLoading: 'Waiting for the device’s voices.',
      builtin: 'English (male site voice)', builtinReady: 'The male site voice is ready. Its voice package downloads on first use.',
      maleUnavailable: 'The male site voice is unavailable in this browser. The selected device voice may differ.',
      voicesChanged: 'Available voices changed. Continue from your saved position.',
      preparing: 'Preparing the male voice…',
      noVoice: 'No English voice is available. Choose another installed voice; pronunciation may differ.',
      reading: 'Reading', paused: 'Paused. Continue resumes from the current passage.', done: 'Reading complete.',
      stopped: 'Reading stopped.', failed: 'Reading could not continue. Check the selected voice and try again.'
    },
    tr: {
      title: 'Sesli okuma', play: 'Tam metni oku', pause: 'Duraklat', resume: 'Kaldığım yerden devam et', stop: 'Durdur', restart: 'Baştan başlat',
      storageUnavailable: 'Bu tarayıcı konumu kaydedemiyor; sayfa açıkken kaldığınız yerden devam edebilirsiniz.',
      saved: 'Okuma konumunuz kayıtlı. Kaldığınız yerden devam edebilir veya baştan başlayabilirsiniz.', tap: 'Ekrana dokunarak duraklatın veya devam edin. Konumunuz bu cihazda saklanır.',
      pausedWord: 'Duraklatıldı. Bildirilen son sözcükten devam edebilirsiniz.', pausedAudio: 'Duraklatıldı. Aynı ses konumundan devam edebilirsiniz.',
      voice: 'Ses', speed: 'Hız', automatic: 'Erkek (Türkçe · cihaz)', device: 'Cihaz sesi (Türkçe)', choose: 'Ses seçin',
      ready: 'Makale metnini okur; kaynakça, menüler ve yayın bilgileri atlanır.',
      unavailable: 'Bu tarayıcı sesli okumayı desteklemiyor.', empty: 'Okunacak makale metni bulunamadı.',
      voicesLoading: 'Cihazın sesleri bekleniyor.',
      builtin: 'Türkçe (erkek site sesi)', builtinReady: 'Erkek site sesi hazır. Ses paketi ilk kullanımda indirilir.',
      maleUnavailable: 'Bu tarayıcıda erkek site sesi kullanılamıyor. Seçilen cihaz sesi farklı olabilir.',
      voicesChanged: 'Kullanılabilir sesler değişti. Kaldığınız yerden devam edebilirsiniz.',
      preparing: 'Erkek sesi hazırlanıyor…',
      noVoice: 'Türkçe ses bulunamadı. Yüklü başka bir ses seçebilirsiniz; telaffuz farklı olabilir.',
      reading: 'Okunuyor', paused: 'Duraklatıldı. Devam ettiğinizde mevcut parça yeniden başlar.', done: 'Okuma tamamlandı.',
      stopped: 'Okuma durduruldu.', failed: 'Okuma sürdürülemedi. Seçilen sesi kontrol edip yeniden deneyin.'
    },
    kmr: {
      title: 'Xwendina bi deng', play: 'Hemû metnê bixwîne', pause: 'Rawestîne', resume: 'Ji cihê mayî berdewam bike', stop: 'Bisekinîne', restart: 'Ji destpêkê bixwîne',
      storageUnavailable: 'Ev gerok nikare cihê we tomar bike. Dema rûpel vekirî ye hûn dikarin berdewam bikin.',
      saved: 'Cihê xwendina we hatiye tomarkirin. Ji wir berdewam bikin an ji destpêkê bixwînin.', tap: 'Ji bo rawestandin an berdewamkirinê li ekranê bidin. Cihê we li ser vê amûrê tê tomarkirin.',
      pausedWord: 'Rawestiyaye. Ji peyva dawî ya hatî ragihandin berdewam bikin.', pausedAudio: 'Rawestiyaye. Ji heman cihê dengê berdewam bikin.',
      voice: 'Deng', speed: 'Lez', automatic: 'Dengê nêr (Kurmancî · amûr)', device: 'Dengê amûrê (Kurmancî)', choose: 'Dengekî hilbijêre',
      ready: 'Metna gotarê dixwîne; çavkanî, menû û agahiyên weşanê derbas dike.',
      unavailable: 'Ev gerok xwendina bi deng piştgirî nake.', empty: 'Metna gotarê ya xwendinê nehat dîtin.',
      voicesLoading: 'Li bendê dengên amûrê ye.',
      builtin: 'Kurmancî (dengê nêr ê malperê)', builtinReady: 'Dengê nêr ê malperê amade ye. Pakêta dengê di bikaranîna yekem de tê daxistin.',
      maleUnavailable: 'Dengê nêr ê malperê di vê gerokê de nayê bikaranîn. Dengê amûrê yê hilbijartî dikare cuda be.',
      voicesChanged: 'Dengên berdest guherîn. Hûn dikarin ji cihê mayî berdewam bikin.',
      preparing: 'Dengê nêr tê amadekirin…',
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
    audioContext: null, audioSource: null, synth: null, synthPromise: null,
    charOffset: 0, boundaryKnown: false, audioOffset: 0, audioDuration: 0, audioRate: 0.95, audioStartedAt: 0,
    cachedAudio: null, pendingAudio: null, positionVoice: '', hasSaved: false, fingerprint: '', storageKey: '',
    contentReady: false, timer: null, lastSave: 0, lifecycle: 0, overlay: null, overlayTimer: null };
  const allowedRates = [0.75, 0.95, 1, 1.25, 1.5];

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
  function maleNativeVoice(voices, language) {
    return voices.find(voice => {
      if (!nativeVoice([voice], language)) return false;
      const name = voice.name.normalize('NFC').toLowerCase();
      const words = name.split(/[^\p{L}]+/u);
      // The Web Speech API has no gender attribute. Only accept explicit male
      // labels or known male voice names; unclassified voices use the site voice.
      if (words.some(word => ['female', 'woman', 'kadın', 'kadin'].includes(word))) return false;
      if (words.some(word => ['male', 'erkek'].includes(word))) return true;
      const names = {en: 'david|mark|george|james|richard|ravi|sean|guy|ryan|prabhat', tr: 'tolga|ahmet'};
      return Boolean(names[language] && new RegExp('^microsoft\\s+(?:' + names[language] + ')(?:$|[\\s(_-])', 'u').test(name));
    }) || null;
  }
  function defaultVoice() {
    return maleNativeVoice(state.voices, state.language) ||
      (builtinSupported() ? builtinVoices[state.language] : nativeVoice(state.voices, state.language));
  }
  function selectedVoice() {
    if (!state.ui) return defaultVoice();
    const value = state.ui.voice.value;
    if (value === builtinValue) return builtinSupported() ? builtinVoices[state.language] : null;
    if (value !== '') return state.voices[Number(value)] || null;
    return defaultVoice();
  }
  function supported() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
  function builtinSupported() {
    return Boolean(builtinVoices[state.language]) && Boolean(window.AudioContext || window.webkitAudioContext) &&
      typeof window.Worker === 'function' && typeof window.WebAssembly === 'object';
  }
  function message(text) { if (state.ui) state.ui.status.textContent = text; }
  function mediaIcon(name) {
    const paths = {
      play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
      resume: 'M8 5v14l11-7z', stop: 'M6 6h12v12H6z', restart: 'M5 5h2v14H5zM19 5v14L8 12z'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false'); svg.setAttribute('class', 'read-aloud-media-icon');
    const path = document.createElementNS(svg.namespaceURI, 'path'); path.setAttribute('d', paths[name]);
    svg.appendChild(path); return svg;
  }
  function hidePlaybackOverlay() {
    if (state.overlayTimer !== null) window.clearTimeout(state.overlayTimer);
    state.overlayTimer = null;
    if (!state.overlay) return;
    state.overlay.classList.remove('is-visible'); state.overlay.setAttribute('aria-hidden', 'true');
    state.overlay.tabIndex = -1; state.overlay.removeAttribute('data-overlay-kind');
    if (document.activeElement === state.overlay) state.overlay.blur();
  }
  function showPlaybackOverlay(kind) {
    if (!state.overlay) return;
    if (state.overlayTimer !== null) window.clearTimeout(state.overlayTimer);
    state.overlayTimer = null;
    const label = copy[state.language][kind === 'pause' ? 'resume' : 'pause'];
    state.overlay.replaceChildren(mediaIcon(kind)); state.overlay.setAttribute('aria-label', label);
    state.overlay.title = label; state.overlay.setAttribute('aria-hidden', 'false'); state.overlay.tabIndex = 0;
    state.overlay.dataset.overlayKind = kind; state.overlay.disabled = !selectedVoice();
    state.overlay.classList.add('is-visible');
    if (kind === 'play') state.overlayTimer = window.setTimeout(function () {
      state.overlayTimer = null;
      if (state.overlay.dataset.overlayKind === 'play') hidePlaybackOverlay();
    }, 1000);
  }
  function togglePageReading() {
    if (state.mode === 'reading' || state.mode === 'loading') pauseReading();
    else if (state.mode === 'paused' || state.hasSaved) resumeReading();
    else speakArticle();
  }
  function updateButtons() {
    if (!state.ui) return;
    const active = state.mode === 'reading' || state.mode === 'loading' || state.mode === 'paused';
    state.ui.play.disabled = !selectedVoice() || active;
    state.ui.pause.disabled = state.mode !== 'reading' && state.mode !== 'loading';
    state.ui.resume.disabled = !selectedVoice() || (state.mode !== 'paused' && !(state.mode === 'idle' && state.hasSaved));
    state.ui.restart.disabled = !selectedVoice();
    state.ui.stop.disabled = !active;
    if (state.overlay) state.overlay.disabled = !selectedVoice();
    state.ui.panel.setAttribute('data-reading-state', state.mode);
  }
  function refreshVoices() {
    if (!state.ui) return;
    const previous = selectedVoice();
    const explicitBuiltin = state.ui.voice.value === builtinValue;
    state.voices = supported() ? window.speechSynthesis.getVoices() : [];
    const native = nativeVoice(state.voices, state.language);
    const male = maleNativeVoice(state.voices, state.language);
    const labels = copy[state.language];
    state.ui.voice.replaceChildren();
    const automatic = document.createElement('option');
    automatic.value = '';
    automatic.textContent = male ? labels.automatic : builtinSupported() ? labels.builtin : native ? labels.device : labels.choose;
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
    state.ui.voiceNote.textContent = selectedVoice() && selectedVoice().builtin ? labels.builtinReady :
      state.ui.voice.value !== '' || male ? '' : native ? labels.maleUnavailable : state.voices.length ? labels.noVoice : labels.voicesLoading;
    if ((state.mode === 'reading' || state.mode === 'loading') && voiceKey(previous) !== voiceKey(selectedVoice())) {
      // A newly chosen engine needs the next user gesture to unlock its audio.
      // Preserve position instead of switching engines during an active passage.
      pauseReading(); message(labels.voicesChanged);
    }
    updateButtons();
  }
  function safeWordOffset(text, requested) {
    let offset = Math.max(0, Math.min(text.length - 1, Math.floor(requested) || 0));
    if (offset > 0 && /[\uDC00-\uDFFF]/.test(text.charAt(offset))) offset -= 1;
    while (offset > 0 && !/\s/.test(text.charAt(offset - 1))) offset -= 1;
    return offset;
  }
  function voiceKey(voice) {
    return voice && voice.builtin ? 'builtin-' + voice.lang + ':espeak-0.4.1-m3-v2' : voice ? 'native:' + (voice.voiceURI || voice.name || voice.lang) : '';
  }
  function prepareContent() {
    if (state.contentReady) return;
    const text = extractText(document);
    state.chunks = splitText(text);
    let hash = 2166136261;
    // A content-change checksum, not a security or authenticity assertion.
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
    state.fingerprint = 'chunks220-v3:' + hash.toString(16) + ':' + text.length;
    const versionMeta = document.querySelector('meta[name="citation_version"]');
    const pathVersion = location.pathname.split('/').find(part => /^v\d+(?:[-.][\w.-]+)?$/.test(part));
    const version = versionMeta && versionMeta.content || pathVersion || 'unversioned';
    state.storageKey = 'zanistarast-reader:v2:' + location.pathname + ':' + state.language + ':' + version;
    state.contentReady = true;
  }
  function clearBookmark() {
    state.hasSaved = false;
    try { window.localStorage.removeItem(state.storageKey); } catch (_) { /* Storage is optional. */ }
  }
  function restoreBookmark() {
    prepareContent();
    try {
      const value = window.localStorage.getItem(state.storageKey);
      if (!value) return;
      if (value.length > 2048) { clearBookmark(); return; }
      const record = JSON.parse(value);
      const finite = (value, max) => Number.isFinite(value) && value >= 0 && value <= max;
      if (!record || record.schema !== 2 || record.fingerprint !== state.fingerprint || record.chunkCount !== state.chunks.length ||
          !Number.isInteger(record.index) || record.index < 0 || record.index >= state.chunks.length ||
          !Number.isInteger(record.charOffset) || !finite(record.charOffset, state.chunks[record.index].length - 1) ||
          !finite(record.audioOffset, 120) || !finite(record.audioDuration, 120) || record.audioOffset > record.audioDuration ||
          !allowedRates.includes(record.rate) || !allowedRates.includes(record.audioRate) ||
          typeof record.voiceKey !== 'string' || record.voiceKey.length > 200 ||
          !Number.isSafeInteger(record.updatedAt) || record.updatedAt < 1 || record.updatedAt > Date.now() + 60000) {
        clearBookmark(); return;
      }
      state.index = record.index;
      state.charOffset = safeWordOffset(state.chunks[state.index], record.charOffset);
      state.boundaryKnown = state.charOffset > 0;
      state.audioOffset = record.audioOffset; state.audioDuration = record.audioDuration;
      state.audioRate = record.audioRate; state.rate = record.rate;
      state.positionVoice = record.voiceKey; state.hasSaved = true;
      if (state.ui) {
        state.ui.speed.value = String(state.rate);
        if (record.voiceKey === voiceKey(builtinVoices[state.language]) && builtinSupported() &&
            Array.from(state.ui.voice.options).some(option => option.value === builtinValue)) state.ui.voice.value = builtinValue;
      }
    } catch (_) { clearBookmark(); }
  }
  function currentAudioOffset() {
    const elapsed = state.audioSource && state.audioContext ? Math.max(0, (Number(state.audioContext.currentTime) || 0) - state.audioStartedAt) : 0;
    return Math.min(state.audioDuration, Math.max(0, state.audioOffset + elapsed));
  }
  function capturePosition() {
    if (!state.audioSource) return;
    state.audioOffset = currentAudioOffset();
    state.audioStartedAt = Number(state.audioContext.currentTime) || 0;
    const passage = state.chunks[state.index];
    if (passage && state.audioDuration > 0) state.charOffset = safeWordOffset(passage, passage.length * state.audioOffset / state.audioDuration);
  }
  function saveBookmark(force) {
    if (!state.hasSaved || !state.chunks[state.index]) return;
    if (!force && Date.now() - state.lastSave < 500) return;
    state.lastSave = Date.now();
    const offset = currentAudioOffset();
    const passage = state.chunks[state.index];
    const charOffset = state.audioSource && state.audioDuration > 0 ? safeWordOffset(passage, passage.length * offset / state.audioDuration) : state.charOffset;
    const record = {schema: 2, fingerprint: state.fingerprint, chunkCount: state.chunks.length,
      index: state.index, charOffset, audioOffset: offset, audioDuration: state.audioDuration,
      audioRate: state.audioRate, rate: state.rate, voiceKey: state.positionVoice, updatedAt: Date.now()};
    try { window.localStorage.setItem(state.storageKey, JSON.stringify(record)); } catch (_) { if (state.ui && state.ui.tapNote) state.ui.tapNote.textContent = copy[state.language].storageUnavailable; }
  }
  function startSaving() {
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(function () { saveBookmark(false); }, 1000);
  }
  function invalidate() {
    capturePosition(); state.token += 1;
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    if (supported()) window.speechSynthesis.cancel();
    if (state.audioSource) {
      state.audioSource.onended = null;
      try { state.audioSource.stop(); } catch (_) { /* Already ended. */ }
      state.audioSource = null;
    }
    state.utterance = null;
  }
  function resetPosition(index) {
    state.index = index; state.charOffset = 0; state.boundaryKnown = false;
    state.audioOffset = 0; state.audioDuration = 0; state.cachedAudio = null;
  }
  function alignVoice(voice) {
    const key = voiceKey(voice);
    if (state.positionVoice && state.positionVoice !== key) {
      // Another engine can reuse the saved word, but not the previous voice's audio clock.
      state.audioOffset = 0; state.audioDuration = 0; state.cachedAudio = null;
      if (voice.builtin && state.charOffset > 0) {
        state.audioOffset = state.charOffset / state.chunks[state.index].length; state.audioDuration = 1;
      }
    }
    state.positionVoice = key;
  }
  function readingFailed() {
    invalidate(); saveBookmark(true); state.mode = 'idle'; hidePlaybackOverlay(); message(copy[state.language].failed); updateButtons();
  }
  function activateVoice(voice) {
    if (voice && voice.builtin) {
      if (!state.audioContext || state.audioContext.state === 'closed') state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      // Unlock audio during the visitor's gesture, before downloading the voice.
      const token = state.token;
      const resumed = state.audioContext.resume();
      if (resumed && resumed.catch) resumed.catch(function () {
        if (token === state.token && (state.mode === 'reading' || state.mode === 'loading')) readingFailed();
      });
    } else if (supported()) window.speechSynthesis.resume();
  }
  function loadBuiltin() {
    if (state.synth) return Promise.resolve(state.synth);
    if (!state.synthPromise) {
      const generation = state.lifecycle;
      const modulePromise = window.ZanistarastKurmanci ? Promise.resolve(window.ZanistarastKurmanci) : import(builtinURL);
      const pending = modulePromise.then(function (module) {
        if (generation !== state.lifecycle) throw new Error('Reader page suspended');
        state.synth = new module.KurmanjiSynth(); return state.synth;
      }).catch(function (error) { if (state.synthPromise === pending) state.synthPromise = null; throw error; });
      state.synthPromise = pending;
    }
    return state.synthPromise;
  }
  function builtinBuffer(index, rate) {
    const key = state.language + ':m3:' + index + ':' + rate;
    if (state.cachedAudio && state.cachedAudio.key === key) return Promise.resolve(state.cachedAudio.buffer);
    if (state.pendingAudio && state.pendingAudio.key === key) return state.pendingAudio.promise;
    const context = state.audioContext;
    const pending = {key};
    pending.promise = loadBuiltin().then(function (synth) { return synth.synthesize(state.chunks[index], rate, state.language); }).then(function (result) {
      if (!result || !result.samples || !result.samples.length || !Number.isFinite(result.sampleRate) || result.sampleRate < 8000) throw new Error('Empty Kurmancî audio');
      const buffer = context.createBuffer(1, result.samples.length, result.sampleRate);
      buffer.getChannelData(0).set(result.samples);
      state.cachedAudio = {key, buffer};
      return buffer;
    }).finally(function () { if (state.pendingAudio === pending) state.pendingAudio = null; });
    state.pendingAudio = pending;
    return pending.promise;
  }
  function speakBuiltin(token) {
    const labels = copy[state.language];
    const index = state.index;
    const rate = state.rate;
    const oldDuration = state.audioDuration;
    const oldOffset = state.audioOffset;
    state.mode = 'loading'; message(labels.preparing); updateButtons();
    builtinBuffer(index, rate).then(function (buffer) {
      if (token !== state.token || state.mode !== 'loading') return;
      const duration = buffer.duration || buffer.length / buffer.sampleRate;
      const offset = oldDuration > 0 ? Math.min(duration, oldOffset / oldDuration * duration) : 0;
      state.audioDuration = duration; state.audioOffset = offset; state.audioRate = rate;
      if (offset >= duration) { advancePassage(); return; }
      const context = state.audioContext;
      const source = context.createBufferSource();
      source.buffer = buffer; source.connect(context.destination);
      state.audioSource = source; state.audioStartedAt = Number(context.currentTime) || 0; state.mode = 'reading';
      source.onended = function () {
        if (token !== state.token || state.mode !== 'reading' || state.audioSource !== source) return;
        state.audioSource = null; advancePassage();
      };
      message(labels.reading + ' · ' + (state.index + 1) + ' / ' + state.chunks.length);
      updateButtons(); source.start(0, offset); saveBookmark(true);
    }).catch(function () { if (token === state.token) readingFailed(); });
  }
  function advancePassage() {
    resetPosition(state.index + 1); saveBookmark(true); state.mode = 'reading'; speakNext();
  }
  function speakNext() {
    if (state.mode !== 'reading') return;
    const labels = copy[state.language];
    if (state.index >= state.chunks.length) {
      invalidate(); clearBookmark(); resetPosition(0); state.mode = 'idle'; hidePlaybackOverlay(); message(labels.done); updateButtons(); return;
    }
    const voice = selectedVoice();
    if (!voice) { invalidate(); saveBookmark(true); state.mode = 'idle'; hidePlaybackOverlay(); message(labels.noVoice); updateButtons(); return; }
    alignVoice(voice); startSaving();
    const token = state.token;
    if (voice.builtin) { speakBuiltin(token); return; }
    const baseOffset = safeWordOffset(state.chunks[state.index], state.charOffset);
    state.charOffset = baseOffset;
    const utterance = new window.SpeechSynthesisUtterance(state.chunks[state.index].slice(baseOffset));
    state.utterance = utterance;
    utterance.voice = voice;
    utterance.lang = voice.lang || {en: 'en-US', tr: 'tr-TR', kmr: 'kmr'}[state.language];
    utterance.rate = state.rate; utterance.pitch = 1;
    utterance.onboundary = function (event) {
      if (token !== state.token || state.mode !== 'reading' || state.utterance !== utterance || !Number.isInteger(event.charIndex) ||
          event.charIndex < 0 || event.charIndex >= utterance.text.length || (event.name && event.name !== 'word')) return;
      state.charOffset = safeWordOffset(state.chunks[state.index], baseOffset + event.charIndex);
      state.boundaryKnown = true; saveBookmark(false);
    };
    utterance.onend = function () { if (token === state.token && state.mode === 'reading' && state.utterance === utterance) advancePassage(); };
    utterance.onerror = function () { if (token === state.token && state.utterance === utterance) readingFailed(); };
    message(labels.reading + ' · ' + (state.index + 1) + ' / ' + state.chunks.length);
    try { window.speechSynthesis.speak(utterance); saveBookmark(true); }
    catch (_) { utterance.onerror(); }
  }
  function beginReading() {
    if (!supported() && !builtinSupported()) {
      invalidate(); saveBookmark(true); state.mode = 'idle';
      hidePlaybackOverlay(); message(copy[state.language].unavailable); updateButtons(); return;
    }
    const voice = selectedVoice();
    if (!voice) {
      invalidate(); saveBookmark(true); state.mode = 'idle';
      hidePlaybackOverlay(); message(copy[state.language].noVoice); updateButtons(); return;
    }
    prepareContent();
    if (!state.chunks.length) { hidePlaybackOverlay(); message(copy[state.language].empty); updateButtons(); return; }
    invalidate(); state.hasSaved = true; state.mode = 'reading';
    try { showPlaybackOverlay('play'); activateVoice(voice); updateButtons(); speakNext(); }
    catch (_) { readingFailed(); }
  }
  function speakArticle() { beginReading(); }
  function restartReading() {
    prepareContent(); invalidate(); clearBookmark(); resetPosition(0); state.positionVoice = ''; beginReading();
  }
  function pauseReading() {
    if (state.mode !== 'reading' && state.mode !== 'loading') return;
    const voice = selectedVoice();
    invalidate(); state.mode = 'paused'; saveBookmark(true); showPlaybackOverlay('pause');
    const labels = copy[state.language];
    message(voice && voice.builtin ? labels.pausedAudio : state.boundaryKnown ? labels.pausedWord : labels.paused); updateButtons();
  }
  function resumeReading() {
    if (state.mode === 'paused' || state.mode === 'idle' && state.hasSaved) beginReading();
  }
  function stopReading() {
    invalidate(); saveBookmark(true); state.mode = 'idle';
    if (state.hasSaved) showPlaybackOverlay('pause'); else hidePlaybackOverlay();
    message(copy[state.language].stopped); updateButtons();
  }
  function restartCurrent() {
    const mode = state.mode;
    invalidate(); saveBookmark(true);
    if (mode === 'reading' || mode === 'loading') beginReading();
    else updateButtons();
  }
  function installPageTap() {
    let gesture = null;
    let lastTap = -Infinity;
    const interactive = 'a,button,input,select,textarea,label,summary,details,nav,form,audio,video,iframe,[role="button"],[role="link"],[contenteditable]:not([contenteditable="false"]),.read-aloud-controls,[data-read-aloud-tap-skip]';
    function point(event) { return event.touches && event.touches[0] || event.changedTouches && event.changedTouches[0] || event; }
    function down(event) {
      if (event.isPrimary === false || event.button !== undefined && event.button !== 0 || event.touches && event.touches.length > 1) {
        if (gesture) gesture.valid = false;
        else gesture = {valid: false, time: Date.now()};
        return;
      }
      const p = point(event);
      gesture = {x: p.clientX || 0, y: p.clientY || 0, scrollX: window.scrollX || 0, scrollY: window.scrollY || 0, valid: true, startedInteractive: Boolean(event.target && event.target.closest && event.target.closest(interactive)), time: Date.now()};
    }
    function move(event) {
      if (!gesture) return;
      const p = point(event);
      if (Math.hypot((p.clientX || 0) - gesture.x, (p.clientY || 0) - gesture.y) > 12 ||
          Math.hypot((window.scrollX || 0) - gesture.scrollX, (window.scrollY || 0) - gesture.scrollY) > 12 ||
          event.touches && event.touches.length > 1) gesture.valid = false;
    }
    document.addEventListener('pointerdown', down, {passive: true});
    document.addEventListener('pointermove', move, {passive: true});
    document.addEventListener('pointerup', move, {passive: true});
    document.addEventListener('pointercancel', function () { if (gesture) gesture.valid = false; }, {passive: true});
    if (!window.PointerEvent) {
      document.addEventListener('mousedown', down, {passive: true});
      document.addEventListener('mousemove', move, {passive: true});
      document.addEventListener('mouseup', move, {passive: true});
      document.addEventListener('touchstart', down, {passive: true});
      document.addEventListener('touchmove', move, {passive: true});
      document.addEventListener('touchend', move, {passive: true});
      document.addEventListener('touchcancel', function () { if (gesture) gesture.valid = false; }, {passive: true});
    }
    document.addEventListener('scroll', function () {
      if (gesture && Math.hypot((window.scrollX || 0) - gesture.scrollX, (window.scrollY || 0) - gesture.scrollY) > 12) gesture.valid = false;
    }, {passive: true, capture: true});
    document.addEventListener('click', function (event) {
      const prior = gesture; gesture = null;
      const target = event.target && event.target.nodeType === 1 ? event.target : event.target && event.target.parentElement;
      const selection = window.getSelection && window.getSelection();
      if (!target || event.defaultPrevented || event.button !== 0 || event.detail > 1 || event.detail === 0 && !prior || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          target.closest(interactive) || selection && !selection.isCollapsed || prior && (!prior.valid || prior.startedInteractive || Date.now() - prior.time > 1500) || Date.now() - lastTap < 350) return;
      lastTap = Date.now();
      togglePageReading();
    });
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
    [['play', speakArticle], ['pause', pauseReading], ['resume', resumeReading], ['stop', stopReading], ['restart', restartReading]].forEach(pair => {
      const button = document.createElement('button'); button.type = 'button';
      button.setAttribute('aria-label', labels[pair[0]]); button.title = labels[pair[0]];
      button.appendChild(mediaIcon(pair[0]));
      const caption = document.createElement('span'); caption.textContent = labels[pair[0]]; button.appendChild(caption);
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
    const tapNote = document.createElement('p'); tapNote.className = 'read-aloud-tap-note'; tapNote.textContent = labels.tap; panel.appendChild(tapNote); ui.tapNote = tapNote;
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
    const overlay = document.createElement('button'); overlay.type = 'button'; overlay.className = 'read-aloud-overlay';
    overlay.setAttribute('data-read-aloud-skip', ''); overlay.lang = state.language;
    overlay.setAttribute('aria-hidden', 'true'); overlay.tabIndex = -1;
    overlay.addEventListener('click', function (event) { event.stopPropagation(); togglePageReading(); });
    state.overlay = overlay; document.body.appendChild(overlay);
    refreshVoices();
    if (supported()) window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    else if (!builtinSupported()) { ui.voice.disabled = true; ui.speed.disabled = true; }
    restoreBookmark();
    if (state.hasSaved) { message(labels.saved); showPlaybackOverlay('pause'); }
    installPageTap();
    updateButtons();
  }
  function getProgress() { return {mode: state.mode, index: state.index, charOffset: state.charOffset,
    audioOffset: currentAudioOffset(), hasSaved: state.hasSaved, storageKey: state.storageKey, fingerprint: state.fingerprint}; }
  window.ZanistarastReader = { extractText: extractText, splitText: splitText, languageOf: languageOf, nativeVoice: nativeVoice, maleNativeVoice: maleNativeVoice, mount: mount, getProgress: getProgress };
  window.speakArticle = speakArticle;
  window.restartReading = restartReading;
  window.pauseReading = pauseReading;
  window.resumeReading = resumeReading;
  window.stopReading = stopReading;
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveBookmark(true);
  });
  window.addEventListener('pagehide', function () {
    saveBookmark(true);
    stopReading();
    hidePlaybackOverlay();
    state.lifecycle += 1;
    if (state.synth) state.synth.destroy();
    state.synth = null; state.synthPromise = null; state.pendingAudio = null;
    if (state.audioContext && typeof state.audioContext.close === 'function') state.audioContext.close();
    state.audioContext = null;
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && state.hasSaved && (state.mode === 'idle' || state.mode === 'paused')) showPlaybackOverlay('pause');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
}());
