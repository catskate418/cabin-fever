/*
 * Russian narrator voice on the server: Silero TTS (v5 Russian) run in a long-lived Python worker,
 * so the model loads once and a line takes well under a second. Everything is local: the model is
 * downloaded while the Docker image is built (tools/prepare-silero-ru.py) and read from disk after —
 * the running game never touches the internet.
 *
 * The TV asks for one part of a line at a time (/api/voice/ru, text in the body), exactly as it does
 * for the English voices. Recently made parts are kept (by size) so repeated lines are instant.
 * AGPLv3 — see LICENSE.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

/** The voices the TV offers for Russian (Silero v5 Russian speakers). */
const VOICES = ['baya', 'aidar', 'kseniya', 'xenia', 'eugene'];
const VOICE_LABELS = /** @type {Record<string, string>} */ ({
  baya: 'Байя — женский', aidar: 'Айдар — мужской', kseniya: 'Ксения — женский', xenia: 'Ксения — женский', eugene: 'Евгений — мужской',
});
const DIR = process.env.RUMPUS_TTS_RU_DIR || path.join(__dirname, '..', 'vendor', 'silero-ru');
const MODEL = process.env.RUMPUS_TTS_RU_MODEL || path.join(DIR, 'v5_ru.pt');
const PYTHON = process.env.RUMPUS_PYTHON || path.join(DIR, 'venv', 'bin', 'python');
const WORKER = path.join(__dirname, 'ru-voice-worker.py');
const CACHE_BYTES = 24 * 1024 * 1024;

/** @type {'off' | 'starting' | 'ready' | 'failed'} */
let state = 'off';
/** @type {import('child_process').ChildProcessWithoutNullStreams | null} */
let proc = null;
let seq = 0;
/** @type {Map<number, { text: string, resolve: (w: Buffer | null) => void }>} */
const waiting = new Map();
/** @type {Map<string, Buffer>} WAV by voice + text */
const cache = new Map();
let cacheBytes = 0;
/** @type {string[]} what the worker says it can speak (the model's own list) */
let speakers = VOICES.slice();

/** Is the model and its Python there? (The TV asks /api/voice before offering Russian speech.) */
function available() {
  try {
    fs.accessSync(PYTHON, fs.constants.X_OK);
    return fs.statSync(MODEL).isFile() && fs.existsSync(WORKER);
  } catch (e) { return false; }
}

/** Start the worker once. RUMPUS_TTS_RU=0 turns Russian speech off (subtitles only, said plainly). */
function start() {
  if (state !== 'off') return;
  if (process.env.RUMPUS_TTS_RU === '0' || !available()) { state = 'failed'; return; }
  state = 'starting';
  try {
    proc = spawn(PYTHON, ['-I', WORKER, MODEL], { stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) { state = 'failed'; return; }
  let buf = '';
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (/** @type {string} */ d) => {
    buf += d;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl);
      buf = buf.slice(nl + 1);
      if (!line.trim()) continue;
      /** @type {any} */
      let msg;
      try { msg = JSON.parse(line); } catch (e) { continue; }
      if (msg.ready) {
        state = 'ready';
        if (Array.isArray(msg.speakers) && msg.speakers.length) speakers = msg.speakers;
        console.log(`  narrator: Russian voice ready (Silero, ${speakers.join('/')})`);
        continue;
      }
      if (msg.error && msg.id == null) { console.warn('[ru-voice]', msg.error); continue; }
      const job = waiting.get(msg.id);
      if (!job) continue;
      waiting.delete(msg.id);
      if (!msg.wav) { job.resolve(null); continue; }
      const wav = Buffer.from(msg.wav, 'base64');
      remember((msg.speaker || '') + '|' + job.text, wav);
      job.resolve(wav);
    }
  });
  proc.stderr.setEncoding('utf8');
  proc.stderr.on('data', (/** @type {string} */ d) => { if (process.env.RUMPUS_DEBUG === '1') process.stderr.write('[ru-voice] ' + d); });
  proc.on('error', () => fail());
  proc.on('exit', () => fail());
}

function fail() {
  if (state === 'failed') return;
  state = 'failed';
  proc = null;
  console.log('  narrator: Russian voice not available on the server — the TV shows subtitles and says so');
  for (const job of waiting.values()) job.resolve(null);
  waiting.clear();
}

/** @param {string} key @param {Buffer} w */
function remember(key, w) {
  const had = cache.get(key);
  if (had) cacheBytes -= had.length;
  cache.set(key, w);
  cacheBytes += w.length;
  while (cacheBytes > CACHE_BYTES && cache.size > 1) {
    const [k, v] = /** @type {[string, Buffer]} */ (cache.entries().next().value);
    cache.delete(k);
    cacheBytes -= v.length;
  }
}

const status = () => state;
/** The voices this server can speak. */
const voices = () => speakers;
const labels = () => VOICE_LABELS;

/**
 * One part of a line as a WAV. `gone()` says the asker left (skip it if it is not being made yet).
 * @param {string} text @param {string} voice @param {() => boolean} [gone] @returns {Promise<Buffer | null>}
 */
function speak(text, voice, gone) {
  const v = speakers.includes(voice) ? voice : speakers[0];
  const clean = String(text || '').slice(0, 400);
  if (!clean.trim()) return Promise.resolve(null);
  const key = v + '|' + clean;
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  start();
  if (state === 'failed') return Promise.resolve(null);
  return new Promise((resolve) => {
    const id = ++seq;
    /** @type {() => void} */
    const send = () => {
      if (gone && gone()) { waiting.delete(id); resolve(null); return; }
      if (!proc || !proc.stdin.writable) { waiting.delete(id); resolve(null); return; }
      proc.stdin.write(JSON.stringify({ id, text: clean, speaker: v }) + '\n');
    };
    waiting.set(id, { text: clean, resolve });
    if (state === 'ready') send();
    else {
      // The model is still loading: send this line once the worker says it is ready.
      /** @type {NodeJS.Timeout | null} */
      const timer = setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); resolve(null); } }, 30000);
      const tick = setInterval(() => {
        if (state === 'ready') { clearInterval(tick); clearTimeout(/** @type {NodeJS.Timeout} */ (timer)); send(); }
        else if (state === 'failed') { clearInterval(tick); clearTimeout(/** @type {NodeJS.Timeout} */ (timer)); waiting.delete(id); resolve(null); }
      }, 50);
    }
  });
}

module.exports = { start, speak, status, voices, labels, available, DIR, MODEL, VOICES };
