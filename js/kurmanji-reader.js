/* SPDX-License-Identifier: GPL-3.0-only */
/* Lazy, same-origin English/Turkish/Kurmancî male speech synthesis. Audio playback belongs to read-aloud.js. */
const MAX_TEXT_LENGTH = 220;
const MAX_PENDING = 8;

export class KurmanjiSynth {
  constructor() {
    this.worker = null;
    this.pending = new Map();
    this.nextId = 1;
    this.destroyed = false;
  }

  async synthesize(text, rate = 0.95, language = 'kmr') {
    language = language === 'ku' ? 'kmr' : language;
    if (this.destroyed) throw this.abortError();
    if (!['en', 'tr', 'kmr'].includes(language)) throw new Error('Unsupported site speech language.');
    if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT_LENGTH) {
      throw new Error('Site speech requires a nonempty passage of at most 220 characters.');
    }
    if (!Number.isFinite(rate) || rate < 0.5 || rate > 2) {
      throw new Error('Unsupported Site reading speed.');
    }
    if (this.pending.size >= MAX_PENDING) throw new Error('The Site reading queue is full.');
    this.ensureWorker();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, {resolve, reject});
      try { this.worker.postMessage({id, text, rate, language}); }
      catch (error) { this.pending.delete(id); reject(error); }
    });
  }

  ensureWorker() {
    if (this.worker) return;
    if (typeof Worker !== 'function') throw new Error('This browser does not support the Site speech worker.');
    this.worker = new Worker(new URL('kurmanji-reader-worker.js?v=20261224-1', import.meta.url), {
      type: 'module', name: 'zanistarast-male-reader'
    });
    this.worker.onmessage = event => {
      const result = event.data;
      if (!result || !this.pending.has(result.id)) return;
      const request = this.pending.get(result.id);
      this.pending.delete(result.id);
      if (result.error) { request.reject(new Error(result.error)); return; }
      if (Object.prototype.toString.call(result.samples) !== '[object Float32Array]' ||
          !result.samples.length || !Number.isFinite(result.sampleRate) ||
          result.sampleRate < 8000 || result.sampleRate > 96000 ||
          result.samples.length > result.sampleRate * 120) {
        request.reject(new Error('The Site speech engine returned invalid audio.'));
        return;
      }
      request.resolve({samples: result.samples, sampleRate: result.sampleRate});
    };
    this.worker.onerror = event => {
      if (event.preventDefault) event.preventDefault();
      this.fail(new Error('The Site speech engine could not load or continue.'));
    };
    this.worker.onmessageerror = () => this.fail(new Error('Site speech audio could not be received.'));
  }

  fail(error) {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    for (const request of this.pending.values()) request.reject(error);
    this.pending.clear();
  }

  abortError() {
    const error = new Error('Site speech synthesis was stopped.');
    error.name = 'AbortError';
    return error;
  }

  destroy() {
    this.destroyed = true;
    this.fail(this.abortError());
  }
}
