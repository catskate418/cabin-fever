/* Rocco, the TV host (an original pixel raccoon) + the offline narrator.
 *
 *   Rumpus.host.say('Ann wins the round!')   — speech bubble + voice (if the narrator is on)
 *   Rumpus.host.cheer()                       — jumps for joy on reveals
 *
 * Russian rooms use only local server Piper, then a local Russian device voice, then subtitles.
 * Voices for the other rooms, best first:
 *  1. Kokoro-82M, a small natural-sounding model (Apache-2.0) in a background worker
 *     (public/tts-worker.js), English, 4 voices (US/UK × female/male) — when its files are in tts/;
 *  2. the server's /api/tts (espeak-ng in the container; offline, robotic, also French);
 *  3. the browser's speechSynthesis (the GitHub Pages build without the model, or no server voice).
 * Kokoro speaks a line part by part (sentences / clauses), so it starts after the first part; a new
 * line cuts the old one off, so it never lags behind the screen. It needs the TV page to be
 * cross-origin isolated (multi-threaded: server.js headers, sw.js on GitHub Pages). A TV too slow
 * for it (2 lines in a row late) switches to the classic voice.
 * Animation runs on the shared 30 fps clock. AGPLv3 — see LICENSE.
 */
'use strict';

(function () {
  const R = window.Rumpus;
  const el = document.createElement('div');
  el.id = 'rocco';
  el.innerHTML = '<div class="rocco-bubble" hidden></div><img class="rocco-img" alt="Rocco the host" width="96" height="96">';
  document.body.appendChild(el);
  const img = /** @type {HTMLImageElement} */ (el.querySelector('.rocco-img'));
  const bubble = /** @type {HTMLElement} */ (el.querySelector('.rocco-bubble'));
  let talkUntil = 0, cheerUntil = 0, bubbleUntil = 0;
  /** The last moment Rocco had something to say or cheer about: he hides a little after it. */
  let lastActive = 0;
  el.classList.add('away');
  let enabled = R.store('rumpus.narrator') !== false; // on by default; lobby toggle
  /** @type {HTMLAudioElement | null} */
  let voice = null;
  /** Narrator voice: a Kokoro voice id, or 'classic' (espeak / the browser's voice). */
  let voiceId = R.store('rumpus.voice') || 'af_heart';
  const VOICES = [['af_heart', 'Natural — US female'], ['am_michael', 'Natural — US male'], ['bf_emma', 'Natural — UK female'], ['bm_george', 'Natural — UK male'], ['classic', 'Classic robot']];

  // ---- Australian: the natural-voice model has American and British voices only. If this TV's
  // browser has its own Australian English voice (macOS, Windows and Edge do; Chrome on Linux
  // doesn't), it is offered as a choice and spoken by the browser.
  const hasSpeech = 'speechSynthesis' in window;
  /** @returns {SpeechSynthesisVoice[]} */
  const aussies = () => (hasSpeech ? speechSynthesis.getVoices().filter((v) => /^en[-_]AU/i.test(v.lang)).slice(0, 4) : []);
  /** The voice picker's list. Each: [id, label, disabled?]. */
  function voiceList() {
    const au = aussies().map((v) => ['sys:' + v.voiceURI, `Australian — ${v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim()} (this TV's own voice)`]);
    return [...VOICES.slice(0, -1), ...(au.length ? au : [['', 'Australian — this TV\'s browser has none', 'disabled']]), VOICES[VOICES.length - 1]];
  }
  /** Stop the browser's voice — only when it's saying something (cancel() on an idle engine still costs). */
  const hush = () => { if (hasSpeech && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); };
  if (hasSpeech) speechSynthesis.addEventListener('voiceschanged', () => document.dispatchEvent(new CustomEvent('cf:voices'))); // they load late
  /** Speak with one of the browser's own voices. @param {string} t @returns {boolean} false if it's gone */
  function speakSystem(t) {
    const v = hasSpeech ? speechSynthesis.getVoices().find((x) => 'sys:' + x.voiceURI === voiceId) : null;
    if (!v) return false;
    hush();
    const u = new SpeechSynthesisUtterance(t);
    u.voice = v; u.lang = v.lang; u.rate = 1.05;
    speechSynthesis.speak(u);
    return true;
  }

  // ---- Kokoro: made by the server when it can (Docker: native, fast), else in a worker on this TV
  /** @type {Worker | null} */
  let worker = null;
  /** 'server' / 'worker' once a natural voice is ready; 'none' if there isn't one. */
  let engine = /** @type {'loading' | 'server' | 'worker' | 'none'} */ ('loading');
  let seq = 0;
  const C = /** @type {any} */ (window).CABIN;
  const base = C ? '' : '/';
  /** The line being spoken: its id, what to do with each part, and how to drop it. */
  /** @type {{ id: number, onPart: (k: number, buf: AudioBuffer) => void, onError: () => void, abort: () => void } | null} */
  let line = null;
  /** A line asked for while the model was still loading: spoken once it's ready (if still fresh). */
  /** @type {{ t: string, at: number } | null} */
  let waiting = null;
  /** How the natural voice is doing (the debug panel and tests). */
  const info = { engine: 'loading', threads: 0, firstMs: /** @type {number | null} */ (null) };

  const ready = (/** @type {'server' | 'worker'} */ e) => {
    engine = e; info.engine = e;
    const w = waiting; waiting = null;
    if (w && Date.now() - w.at < 2500 && enabled) speakNatural(w.t);
  };
  /** The model in a worker on this TV (GitHub Pages, or a server without the native runtime). @param {string | null} dtype */
  function startWorker(dtype) {
    try {
      worker = new Worker(base + 'tts-worker.js', { type: 'module' });
      worker.onmessage = (e) => {
        const d = e.data || {};
        if (d.ready) {
          info.threads = d.threads || 1;
          if (info.threads < 2) console.info('[narrator] natural voice on 1 thread (page not cross-origin isolated): it may lag');
          return ready('worker');
        }
        if (!line || d.id !== line.id) return; // an old line: dropped
        if (d.error || !d.samples) { line.onError(); return; }
        const ctx = audio();
        if (!ctx) return;
        const buf = ctx.createBuffer(1, d.samples.length, d.rate);
        buf.copyToChannel(d.samples, 0);
        line.onPart(d.k, buf);
      };
      worker.onerror = () => { worker = null; engine = 'none'; info.engine = 'none'; };
      worker.postMessage({ id: 0, text: '', dtype }); // load the model now, while the room fills up
    } catch (e) { worker = null; engine = 'none'; info.engine = 'none'; }
  }
  // Ask what this server/build has (a missing file would log a 404 on the TV).
  void fetch(base + 'api/voice').then((r) => r.json()).then((/** @type {{ available?: boolean, server?: boolean, dtype?: string, ru?: boolean, ruVoices?: string[], ruVoiceLabels?: Record<string, string> }} */ v) => {
    ruServer = !!(v && v.ru); // false: Russian rooms get this TV's own voice (or subtitles)
    // (Array.isArray's narrowing is weak under checkJs: copy into a fresh array.)
    /** @type {string[]} */
    const list = [];
    if (v && Array.isArray(v.ruVoices)) for (const id of v.ruVoices) if (typeof id === 'string') list.push(id);
    ruVoices = list;
    ruLabels = (v && v.ruVoiceLabels) || {};
    if (!ruSpeaker || (ruVoices.length && !ruVoices.includes(ruSpeaker))) ruSpeaker = ruVoices[0] || '';
    if (v && v.server) return ready('server');
    if (!v || !v.available || typeof Worker === 'undefined') { engine = 'none'; info.engine = 'none'; return; }
    startWorker(v.dtype || null);
  }).catch(() => { engine = 'none'; info.engine = 'none'; });

  /** Cut a line into short parts so the first one is ready fast: sentences, then clauses of long
   * sentences; tiny bits ride along with a neighbour. @param {string} t */
  function parts(t) {
    const out = [];
    for (const sentence of t.split(/(?<=[.!?…])\s+/)) {
      // Clauses of longer sentences: the first sound waits only for the first clause.
      if (sentence.length <= 50) { out.push(sentence); continue; }
      out.push(...sentence.split(/(?<=[,;:])\s+|\s+(?=—)/));
    }
    /** @type {string[]} */
    const merged = [];
    for (const p of out.map((x) => x.trim()).filter(Boolean)) {
      if (merged.length && (p.length < 14 || merged[merged.length - 1].length < 14) && merged[merged.length - 1].length + p.length < 60) merged[merged.length - 1] += ' ' + p;
      else merged.push(p);
    }
    // The first part is only a few words: the voice starts as soon as those are made, the rest is
    // made while they play (on a TV, a whole first sentence took seconds).
    const words = merged.length ? merged[0].split(' ') : [];
    if (words.length > 6) merged.splice(0, 1, words.slice(0, 4).join(' '), words.slice(4).join(' '));
    return merged;
  }

  // Natural-voice audio plays through Web Audio: parts are scheduled back to back (no gaps, no
  // files), and a new line stops the old one at once.
  /** @type {AudioContext | null} */
  let actx = null;
  function audio() {
    // The music's AudioContext, not a second one (see music.js audio()).
    if (!actx) {
      try {
        const m = window.Rumpus.music;
        actx = m && m.audio ? /** @type {AudioContext} */ (m.audio().ctx) : new AudioContext();
      } catch (e) { return null; }
    }
    const c = /** @type {AudioContext} */ (actx);
    if (c.state !== 'running') void c.resume();
    return c;
  }
  /** @type {AudioBufferSourceNode[]} */
  let playing = [];
  let nextAt = 0;
  /** Recently made parts by voice + text: repeated lines ("Time's up!") start instantly. */
  /** @type {Map<string, AudioBuffer>} */
  const made = new Map();
  /** Decoded parts kept (each is a few hundred KB of PCM: 80 held tens of MB on a TV). */
  const MADE_MAX = 20;
  /** Lines in a row whose first part came too late: this TV can't keep up → classic voice. */
  let lateLines = 0;
  /** The first sound of a line must come within this long, or the line is skipped (its text is on
   * screen): a voice that trails the text is worse than none. Two such lines in a row → classic voice. */
  const FIRST_PART_MS = 2000;
  const LATE_LIMIT = 2;

  function stopNatural() {
    for (const n of playing) { try { n.stop(); } catch (e) { /* not started */ } }
    playing = [];
    if (line) line.abort();
    line = null;
  }

  // The voice shares the music's AudioContext and ends in its master limiter (a second context made
  // some TVs resample the songs high-pitched, and the two outputs clipped in the system mixer). Each
  // part is scaled to a fixed peak (VOICE_PEAK) and goes through a voice limiter first, leaving
  // headroom for the (ducked) music underneath.
  const VOICE_PEAK = 0.5;
  /** @type {AudioNode | null} */
  let voiceOut = null;
  /** @param {AudioContext} ctx */
  function voiceBus(ctx) {
    if (voiceOut) return voiceOut;
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -9; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
    const m = window.Rumpus.music;
    lim.connect(m && m.audio && m.audio().ctx === ctx ? m.audio().out : ctx.destination);
    voiceOut = lim;
    return lim;
  }
  /** Gain for a part: Silero's own level is kept (it is normalised already, and lifting a quiet
   * syllable to a fixed peak made Russian speech sound flat and thin); only a part that would clip
   * is turned down. Kokoro parts still get the old lift. @param {AudioBuffer} buf @param {boolean} [native] */
  function peakGain(buf, native = false) {
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) { const v = d[i] < 0 ? -d[i] : d[i]; if (v > peak) peak = v; }
    }
    if (peak <= 0) return 1;
    if (native) return peak > 0.98 ? 0.98 / peak : 1;
    return Math.min(2, VOICE_PEAK / peak);
  }
  /** @param {AudioBuffer} buf @param {boolean} [native] the part is already at a good level (Silero) */
  function schedule(buf, native = false) {
    const ctx = /** @type {AudioContext} */ (actx);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const level = ctx.createGain();
    level.gain.value = peakGain(buf, native);
    src.connect(level);
    level.connect(voiceBus(ctx));
    const at = Math.max(ctx.currentTime + 0.03, nextAt);
    src.start(at);
    nextAt = at + buf.duration;
    playing.push(src);
    src.onended = () => { playing = playing.filter((x) => x !== src); };
    talkUntil = Math.max(talkUntil, Date.now() + (nextAt - ctx.currentTime) * 1000);
    wake();
  }

  /** One line for the lobby: what the 🎙 picker will actually sound like right now. */
  function status() {
    if (R.i18n && R.i18n.lang && R.i18n.lang() === 'ru') {
      // Russian is made by the server (local Piper) or by this TV's own Russian voice; no English voice.
      if (ruServer === null) return 'Проверяем русский голос…';
      if (ruServer) return 'Русский голос готов';
      return ruVoice() ? 'Русский голос этого телевизора' : 'Русского голоса нет — читайте субтитры';
    }
    if (voiceId === 'classic' || voiceId.startsWith('sys:')) return '';
    if (engine === 'loading') return 'natural voice loading…';
    if (engine === 'none') return 'no natural voice here — using the robot voice';
    if (lateLines >= LATE_LIMIT) return 'this device is too slow for the natural voice — using the robot voice';
    return 'natural voice ready';
  }
  let lastStatus = '';
  setInterval(() => { const s = status(); if (s !== lastStatus) { lastStatus = s; document.dispatchEvent(new CustomEvent('cf:voice', { detail: s })); } }, 500);

  /** Can the natural voice speak right now? (While it loads, lines wait for it.) */
  const naturalOn = () => voiceId !== 'classic' && !voiceId.startsWith('sys:') && engine !== 'none' && lateLines < LATE_LIMIT;

  /** Speak with Kokoro, part by part. Falls back to the classic voice only if it fails.
   * @param {string} t @param {{ patience?: number, done?: (ok: boolean) => void }} [opt] */
  function speakNatural(t, opt = {}) {
    stopNatural();
    const done = opt.done || (() => {});
    if (engine === 'loading') { waiting = { t, at: Date.now() }; done(false); return; } // say it when ready
    const ctx = audio();
    if (!ctx || engine === 'none') { done(false); classic(t, false); return; }
    nextAt = 0;
    const list = parts(t);
    const key = (/** @type {string} */ p) => voiceId + '|' + p;
    const id = ++seq;
    const t0 = Date.now();
    let got = 0;
    let started = false;
    /** Parts that arrived early, waiting for the ones before them. @type {Map<number, AudioBuffer>} */
    const early = new Map();
    const late = setTimeout(() => {
      if (started || !line || line.id !== id) return;
      // Too slow on this TV: skip this line (the text is on screen) rather than talk over the next.
      lateLines++;
      if (lateLines >= LATE_LIMIT) console.warn('[narrator] this TV is too slow for the natural voice — using the classic one');
      stopNatural();
      done(false);
    }, opt.patience || FIRST_PART_MS);
    const play = (/** @type {number} */ k, /** @type {AudioBuffer} */ buf) => {
      early.set(k, buf);
      while (early.has(got)) {
        const b = /** @type {AudioBuffer} */ (early.get(got));
        early.delete(got);
        if (!started) { started = true; clearTimeout(late); lateLines = 0; info.firstMs = Date.now() - t0; done(true); }
        schedule(b);
        got++;
      }
    };
    // Parts already made come from memory; only the rest are asked for.
    const todo = [];
    for (let k = 0; k < list.length; k++) {
      const hit = made.get(key(list[k]));
      if (hit && todo.length === 0) play(k, hit); else todo.push(k);
    }
    if (!todo.length) { clearTimeout(late); return; }
    const offset = todo[0];
    /** @type {AbortController[]} */
    const requests = [];
    line = {
      id,
      onPart: (k, buf) => {
        made.set(key(list[k]), buf);
        if (made.size > MADE_MAX) made.delete(/** @type {string} */ (made.keys().next().value));
        play(k, buf);
      },
      onError: () => { clearTimeout(late); if (line && line.id === id) { stopNatural(); done(false); classic(t, false); } },
      abort: () => { clearTimeout(late); requests.forEach((r) => r.abort()); if (engine === 'worker' && worker) worker.postMessage({ cancel: true }); },
    };
    const mine = line;
    if (engine === 'worker') {
      // The worker numbers parts from 0: map them back to their place in the line.
      const onPart = mine.onPart;
      mine.onPart = (k, buf) => onPart(k + offset, buf);
      /** @type {Worker} */ (worker).postMessage({ id, parts: list.slice(offset), voice: voiceId });
      return;
    }
    // Server: one request per part, all at once; the server makes them in order and the first
    // plays as soon as it arrives. A newer line aborts these (the server skips what it hasn't started).
    for (let k = offset; k < list.length; k++) {
      const ac = new AbortController();
      requests.push(ac);
      const part = k;
      void fetch(`${base}api/voice/say?v=${encodeURIComponent(voiceId)}&t=${encodeURIComponent(list[k])}`, { signal: ac.signal })
        .then((r) => { if (!r.ok) throw new Error('voice ' + r.status); return r.arrayBuffer(); })
        .then((ab) => ctx.decodeAudioData(ab))
        .then((buf) => { if (line === mine) mine.onPart(part, buf); })
        .catch((e) => { if (line === mine && !(e && e.name === 'AbortError')) mine.onError(); });
    }
  }

  // ---- Russian narrator ----------------------------------------------------------------
  // The server makes Russian speech with a local Piper voice (core/piper-ru.js, offline after the
  // image is built). If the server has no Russian voice, this TV's own ru-RU voice speaks; if it has
  // none either, the subtitles stay and one Russian note says why. An English voice never reads
  // Russian text.
  /** Does the server have the Russian voice? null until /api/voice answers. @type {boolean | null} */
  let ruServer = null;
  /** The Russian voices this server offers (Silero speakers), and the one picked for this TV. */
  /** @type {string[]} */
  let ruVoices = [];
  /** @type {Record<string, string>} */
  let ruLabels = {};
  let ruSpeaker = R.store('rumpus.ruVoice') || '';
  /** The Russian line being made/played (a new line, a language change or Stop cancels it). */
  let ruSeq = 0;
  /** @type {AbortController | null} */
  let ruCtrl = null;
  let ruNoticeShown = false;

  /** This TV's own Russian voice (phones/TVs with a Russian system voice). @returns {SpeechSynthesisVoice | null} */
  function ruVoice() {
    if (!hasSpeech) return null;
    const all = speechSynthesis.getVoices().filter((v) => /^ru([-_]|$)/i.test(v.lang));
    return all.find((v) => v.localService) || all[0] || null;
  }

  /** Stop the Russian line (the audio nodes are the shared `playing` list, cleared here too). */
  function stopRu() {
    ruSeq++;
    if (ruCtrl) { ruCtrl.abort(); ruCtrl = null; }
    for (const n of playing) { try { n.stop(); } catch (e) { /* not started */ } }
    playing = [];
    if (hasSpeech && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  }

  /** The whole line in this TV's own Russian voice; without one, subtitles only (said once). */
  /** @param {string} t */
  function speakRuDevice(t) {
    const v = ruVoice();
    if (!v) {
      if (!ruNoticeShown) {
        ruNoticeShown = true;
        document.dispatchEvent(new CustomEvent('cf:voice', { detail: 'Русского голоса нет — читайте субтитры' }));
      }
      return;
    }
    hush();
    const u = new SpeechSynthesisUtterance(t);
    u.voice = v; u.lang = v.lang || 'ru-RU'; u.rate = 1.0;
    speechSynthesis.speak(u);
  }

  /** Speak Russian: the server's voice part by part, else this TV's own. @param {string} t */
  function speakRu(t) {
    stopRu();
    const id = ruSeq;
    const ctx = audio();
    if (!ctx) { speakRuDevice(t); return; }
    if (ruServer === null) {
      // /api/voice has not answered yet: ask once more, then speak (a moment's wait, not a fallback).
      void fetch(base + 'api/voice').then((r) => r.json()).then((/** @type {any} */ v) => {
        ruServer = !!(v && v.ru);
        /** @type {string[]} */
        const again = [];
        if (v && Array.isArray(v.ruVoices)) for (const id of v.ruVoices) if (typeof id === 'string') again.push(id);
        ruVoices = again;
        ruLabels = (v && v.ruVoiceLabels) || {};
        if (!ruSpeaker || (ruVoices.length && !ruVoices.includes(ruSpeaker))) ruSpeaker = ruVoices[0] || '';
        if (id === ruSeq) speakRu(t);
      }).catch(() => { ruServer = false; speakRuDevice(t); });
      return;
    }
    if (ruServer === false) { speakRuDevice(t); return; }
    const list = parts(t);
    nextAt = 0;
    const ctrl = new AbortController();
    ruCtrl = ctrl;
    /** Parts made but not yet in order. @type {Map<number, AudioBuffer>} */
    const early = new Map();
    let next = 0;
    /** @param {number} k @param {AudioBuffer} buf */
    const play = (k, buf) => {
      early.set(k, buf);
      while (early.has(next)) {
        const b = /** @type {AudioBuffer} */ (early.get(next));
        early.delete(next);
        if (id !== ruSeq) return;
        schedule(b, true); // Silero's own level
        next++;
      }
    };
    for (let k = 0; k < list.length; k++) {
      const part = k;
      // The text goes in the body, not the URL: player names and prompts never land in a log.
      void fetch(base + 'api/voice/ru', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: list[part], speaker: ruSpeaker }),
        signal: ctrl.signal,
      }).then((r) => {
        if (!r.ok) throw new Error('ru voice ' + r.status);
        ruServer = true;
        return r.arrayBuffer();
      }).then((ab) => ctx.decodeAudioData(ab))
        .then((buf) => { if (id === ruSeq) play(part, buf); })
        .catch((e) => {
          if (ctrl.signal.aborted || id !== ruSeq) return;
          // No Russian voice on this server: the TV's own, once for the whole line.
          ruServer = false;
          if (part === 0) speakRuDevice(t);
        });
    }
  }

  /** The browser's own voice closest to the chosen narrator (accent, then female/male by name —
   * browsers don't say which is which). Only used when the natural voice can't run. @param {boolean} fr */
  function browserVoice(fr) {
    const all = speechSynthesis.getVoices();
    const lang = fr ? 'fr' : voiceId[0] === 'b' ? 'en-GB' : 'en-US';
    const female = voiceId[1] !== 'm';
    const FEMALE = /female|samantha|victoria|karen|moira|tessa|fiona|zira|hazel|susan|aria|jenny|libby|sonia|emma|amelie|denise|woman/i;
    const MALE = /\bmale|daniel|alex|fred|george|david|mark|ryan|guy|thomas|oliver|arthur|henri|\bman\b/i;
    const score = (/** @type {SpeechSynthesisVoice} */ v) => (v.lang.replace('_', '-').startsWith(lang) ? 4 : v.lang.startsWith(lang.slice(0, 2)) ? 2 : 0)
      + ((female ? FEMALE : MALE).test(v.name) ? 1.5 : (female ? MALE : FEMALE).test(v.name) ? -1 : 0) + (v.localService ? 0.2 : 0);
    return all.toSorted((a, b) => score(b) - score(a))[0] || null;
  }

  /** espeak-ng (server) or the browser's voice. @param {string} t @param {boolean} fr */
  function classic(t, fr) {
    if (C && 'speechSynthesis' in window) {
      hush();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = fr ? 'fr-FR' : voiceId[0] === 'b' ? 'en-GB' : 'en-US';
      const v = browserVoice(fr);
      if (v) u.voice = v;
      speechSynthesis.speak(u);
      return;
    }
    const a = new Audio('/api/tts?text=' + encodeURIComponent(t) + (fr ? '&lang=fr' : ''));
    voice = a;
    a.play().catch(() => {
      // No server voice (e.g. running outside the container): use the browser's, if any.
      if ('speechSynthesis' in window) { hush(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); }
    });
  }

  // 30 fps clock: bob while idle, flap the mouth while talking, jump when cheering. Rocco is on the
  // clock only while he's out (say/cheer wake him; he leaves it once he's away again), and the DOM is
  // written only when his pose or height changes.
  let shownPose = '', shownBob = NaN, isAway = true;
  /** @type {(() => void) | null} */
  let offClock = null;
  /** @param {number} frame */
  function tick(frame) {
    const now = Date.now();
    const cheering = now < cheerUntil;
    const talking = now < talkUntil;
    const f = cheering ? 'cheer' : talking && frame % 8 < 4 ? 'talk' : 'idle';
    if (f !== shownPose) { shownPose = f; img.src = R.sprites.roccoUrl(f); }
    const bob = Math.round(cheering ? -Math.abs(Math.sin(frame / 4)) * 18 : (frame % 30 < 15 ? 0 : -3));
    if (bob !== shownBob) { shownBob = bob; img.style.transform = `translateY(${bob}px)`; }
    if (bubbleUntil && now > bubbleUntil) { bubble.hidden = true; bubbleUntil = 0; }
    // He pops up from the bottom edge to say his line (or cheer), and ducks back down after it.
    if (talking || cheering || !bubble.hidden) lastActive = now;
    const away = now - lastActive > 700;
    if (away !== isAway) { isAway = away; el.classList.toggle('away', away); }
    if (away && offClock) { offClock(); offClock = null; }
  }
  /** Put Rocco on the clock (he has something to say or cheer about). */
  tick(R.clock.frame()); // the idle pose, before he's first needed
  function wake() {
    lastActive = Date.now();
    if (!offClock) offClock = R.clock.add(tick);
  }

  /** Spoken version of on-screen text: blanks read as "blank" ("пропуск" in Russian). @param {string} text */
  const speakable = (text) => text
    .replace(/_{2,}/g, (R.i18n && R.i18n.lang() === 'ru') ? ' пропуск ' : ' blank ')
    .replace(/\s+/g, ' ').trim().slice(0, 240);

  /** The phase/language a line belongs to (host.js sets it on every state update): a delayed line
   * from an old screen is dropped instead of talking over the new one. */
  let context = 0;
  /** The screen the narrator is on now (language + phase/game/round…). */
  let contextKey = '';
  /** A new screen (or language) cuts the old line at once and gives out a fresh token; the same
   * screen keeps its token, so a line queued for it still plays.
   * @param {string} lang @param {string} key @returns {number} a token for say() */
  function setContext(lang, key) {
    const k = `${lang || 'en'}|${key || ''}`;
    if (k !== contextKey) { contextKey = k; stop(); }
    return context;
  }
  /** A new phase or language: cut the voice at once (the old queue must not finish over the new screen). */
  function stop() {
    context++;
    if (voice) { voice.pause(); voice = null; }
    stopNatural();
    stopRu();
    waiting = null;
  }

  /** @param {string} text @param {number} [token] from setContext(): the line is dropped if the screen moved on */
  function say(text, token) {
    if (token != null && token !== context) return;
    // A Russian room never hears an English line: translate it through the dictionary, and if that
    // leaves no Russian (an untranslated fragment), show the subtitle and stay silent instead of
    // feeding English letters to a Russian voice.
    if (R.i18n && R.i18n.lang && R.i18n.lang() === 'ru') {
      const ru = R.i18n.tr(text);
      if (ru) text = ru;
    }
    const t = speakable(text);
    if (!t) return;
    bubble.textContent = t;
    bubble.hidden = false;
    const ms = Math.min(9000, 1500 + t.length * 60);
    bubbleUntil = Date.now() + ms;
    talkUntil = Date.now() + Math.min(ms, 600 + t.length * 55);
    wake();
    if (!enabled) return;
    if (voice) { voice.pause(); voice = null; }
    hush();
    stopNatural();
    stopRu();
    waiting = null;
    const lang = R.i18n && R.i18n.lang ? R.i18n.lang() : 'en';
    const fr = lang === 'fr';
    if (R.music && R.music.duck) R.music.duck(Math.min(8000, 800 + t.length * 70), 0.45);
    // Russian text is never read by an English voice: the server's Russian voice, this TV's own
    // Russian voice, or subtitles only (the bubble is already up). Text with no Cyrillic left is a
    // line we could not translate: the subtitle stays, and nothing is spoken rather than garbled.
    if (lang === 'ru') {
      if (!/[\u0400-\u04FF]/.test(t)) return;
      speakRu(t);
      return;
    }
    // Kokoro speaks English only; French rooms, the "Classic robot" choice and TVs without the
    // model (or too slow for it) use the classic voice.
    if (!fr && voiceId.startsWith('sys:') && speakSystem(t)) return;
    if (fr || !naturalOn()) { classic(t, fr); return; }
    speakNatural(t);
  }

  function cheer() { cheerUntil = Date.now() + 1500; wake(); }

  R.host = {
    say, cheer, stop, setContext,
    isEnabled: () => enabled,
    /** @param {boolean} on */
    setEnabled(on) { enabled = on; R.store('rumpus.narrator', on); if (!on) { if (voice) voice.pause(); stopNatural(); waiting = null; } },
    /** @param {boolean} on */
    show(on) { el.hidden = !on; },
    voices: voiceList,
    voiceStatus: status,
    voice: () => voiceId,
    /** @param {string} id */
    setVoice(id) { voiceId = id; lateLines = 0; R.store('rumpus.voice', id); },
    /** The Russian voices this TV can use right now: the server's (Silero speakers) or this TV's own. */
    ruVoiceList: () => (ruServer ? ruVoices.map((/** @type {string} */ id) => [id, (ruLabels && ruLabels[id]) || id]) : []),
    ruVoice: () => ruSpeaker,
    /** @param {string} id */
    setRuVoice(id) { ruSpeaker = id; R.store('rumpus.ruVoice', id); },
    /** True once the natural voice is loaded (tests / the debug panel). */
    natural: () => engine === 'server' || engine === 'worker',
    /** Speak with the natural voice only; resolves whether it worked (tests). */
    testNatural: (/** @type {string} */ t, /** @type {number} */ ms) => new Promise((/** @type {(ok: boolean) => void} */ res) => speakNatural(speakable(t), { patience: ms, done: res })),
    /** Threads the voice runs on, and how long the last line took to start (ms). */
    voiceInfo: () => ({ ...info, isolated: !!window.crossOriginIsolated }),
    /** Tests: the gain a voice part gets (peaks land at VOICE_PEAK, so voice + ducked music can't clip). */
    voicePeakGain: peakGain,
  };
})();
