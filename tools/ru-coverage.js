#!/usr/bin/env node
/*
 * Russian coverage report (reproducible): what the Russian build actually has, per bank and for the UI.
 *
 *   node tools/ru-coverage.js            human-readable report, exit 1 if a bank has gaps
 *   node tools/ru-coverage.js --json     the same numbers as JSON
 *
 * For every shipped pool it prints: source records, records with a Russian version, incomplete fields,
 * missing or conflicting ids, explicit exceptions — by stable record id, field and language. It also
 * checks the Russian layer's structure (same `correct` index, same number of choices, blanks kept,
 * same `a` flag, a source tag) and reports the UI dictionary's coverage of the screens' strings.
 * Latin letters are a hint, not a test: a Russian card may keep a name ("ABBA"), and a translation
 * that happens to have no Latin letters is not proof either.
 * AGPLv3 — see LICENSE.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const POOLS = path.join(ROOT, 'games', 'data', 'pools');
const RU = path.join(ROOT, 'games', 'data', 'ru');
const jsonOut = process.argv.includes('--json');

/** Fields each pool shows in the room's language. @type {Record<string, string[]>} */
const FIELDS = {
  punchline: ['text'], mostlikely: ['text'], majority: ['text'], telephone: ['text'],
  confessions: ['text'], 'crush-openers': ['text'], 'crush-replies': ['text'],
  'cah-black': ['text'], 'cah-white': ['text'],
  trivia: ['q', 'choices', 'cat'], fibbage: ['q', 'answer', 'cat'], closest: ['q', 'unit'],
  deepend: ['q', 'answers'], imposter: ['category', 'words'],
};
/** @type {Record<string, string[]>} */
const LISTS = { trivia: ['choices'], deepend: ['answers'], imposter: ['words'] };
const BLANK = /_{2,}|\{\}/g;

/** @param {string} file @returns {any} */
function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; }
}

/** Count the blanks in a string. @param {string} s */
const blanks = (s) => (String(s).match(BLANK) || []).length;

/**
 * @typedef {{ pool: string, source: number, translated: number, exceptions: number,
 *   missing: string[], incomplete: { id: string, fields: string[] }[], unknown: string[],
 *   conflicts: { id: string, why: string }[], badStructure: { id: string, field: string, why: string }[] }} PoolReport
 */
/** @param {string} name @returns {PoolReport} */
function reportPool(name) {
  /** @type {any[]} */
  const src = readJson(path.join(POOLS, `${name}.json`)) || [];
  /** @type {any[]} */
  const ru = readJson(path.join(RU, `${name}.json`)) || [];
  /** @type {Map<string, any>} */
  const byId = new Map(ru.map((/** @type {any} */ r) => [String(r.id).replace(/^ru:/, ''), r]));
  const srcIds = new Set(src.map((/** @type {any} */ r) => r.id));
  /** @type {PoolReport} */
  const out = { pool: name, source: src.length, translated: 0, exceptions: 0, missing: [], incomplete: [], unknown: [], conflicts: [], badStructure: [] };
  for (const row of /** @type {any[]} */ (src)) {
    const tr = byId.get(row.id);
    if (!tr) {
      if (!row.ruException) out.missing.push(row.id);
      continue;
    }
    if (tr.ruException) { out.exceptions++; out.translated++; continue; }
    const fields = FIELDS[name] || [];
    // An empty `unit` is a complete answer ("How many cards in a deck?" has no unit).
    const gaps = fields.filter((/** @type {string} */ f) => tr[f] == null || (f !== 'unit' && typeof tr[f] === 'string' && !tr[f].trim()));
    if (gaps.length) { out.incomplete.push({ id: row.id, fields: gaps }); continue; }
    // Structure: choices/answers/words keep their length and order; trivia keeps its correct index.
    for (const f of LISTS[name] || []) {
      // (the lists are typed: a length/order check per field)
      const a = row[f] || [], b = tr[f] || [];
      if (a.length !== b.length) out.badStructure.push({ id: row.id, field: f, why: `${a.length} source entries, ${b.length} Russian` });
      // The Deep End's answers carry a tier ([tier, word]): a translated answer must keep its tier.
      if (name === 'deepend') {
        const badTier = a.findIndex((/** @type {any[]} */ x, /** @type {number} */ i) => !Array.isArray(b[i]) || b[i][0] !== x[0]);
        if (badTier >= 0) out.badStructure.push({ id: row.id, field: 'answers', why: `tier lost at ${badTier}` });
      }
      // A Russian list must not collapse two different source entries into one word (two choices
      // reading the same, or an imposter word that is no longer in its category).
      if (name === 'trivia' && new Set(b.map((/** @type {string} */ x) => String(x).trim().toLowerCase())).size !== b.length) {
        out.conflicts.push({ id: row.id, why: 'two Russian choices read the same' });
      }
      if (name === 'imposter' && !b.includes(tr.word)) out.conflicts.push({ id: row.id, why: 'the secret word is not in the list' });
    }
    if (name === 'trivia' && tr.correct !== row.correct) out.badStructure.push({ id: row.id, field: 'correct', why: `${row.correct} → ${tr.correct}` });
    for (const f of ['q', 'text', 'answer']) {
      if (typeof row[f] === 'string' && typeof tr[f] === 'string' && blanks(row[f]) !== blanks(tr[f])) {
        out.badStructure.push({ id: row.id, field: f, why: `${blanks(row[f])} blanks → ${blanks(tr[f])}` });
      }
    }
    if (row.a !== tr.a) out.conflicts.push({ id: row.id, why: 'adult flag differs' });
    if (tr.lang !== 'ru') out.conflicts.push({ id: row.id, why: `lang ${tr.lang}` });
    if (tr.id !== 'ru:' + row.id) out.conflicts.push({ id: row.id, why: `id ${tr.id}` });
    out.translated++;
  }
  for (const id of byId.keys()) if (!srcIds.has(id)) out.unknown.push(id);
  return out;
}

/**
 * UI dictionary coverage: English strings the screens render that have no Russian.
 * @returns {{ text: string, file: string }[]}
 */
function reportUi() {
  // i18n.js is a browser script: give it the few globals it touches at load time.
  const g = /** @type {any} */ (globalThis);
  g.window = g.window || {};
  g.window.Rumpus = g.window.Rumpus || {};
  g.MutationObserver = g.MutationObserver || class { observe() {} disconnect() {} };
  g.document = g.document || { body: { nodeType: 1, closest: () => null, getAttribute: () => null }, documentElement: { lang: 'en' } };
  require(path.join(ROOT, 'public', 'i18n.js'));
  /** @type {Record<string, string>} */
  const dict = g.window.Rumpus.i18n.RU;
  const files = ['host.js', 'play.js', 'games.js', 'host-character.js'];
  /** Strings that look like UI text in a template literal or a quoted argument. Escapes are undone
   * first (the dictionary holds the real text: 'who\'s' is "who's", 'a\\nb' is a two-line banner).
   * Technical tokens (key names, DOM events, error names) are not UI text. */
  const CODE = /^(Arrow(Left|Right|Up|Down)|Enter|Escape|Backspace|Space|Tab|Home|End|Page(Up|Down)|XF86Back|BrowserBack|GoBack|DeviceOrientationEvent|NotAllowedError|AbortError|Time|English|Français|Settings|Content-Type)$/;
  const missing = new Map();
  /** A JS string literal's contents, escapes undone ('who\'s' → "who's", 'a\\nb' → a two-line banner). */
  /** @param {string} raw */
  const unescape = (raw) => raw.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\(.)/g, '$1');
  for (const f of files) {
    const src = fs.readFileSync(path.join(ROOT, 'public', f), 'utf8');
    // A small scanner rather than one regex: an apostrophe inside "…" must not end the string, and a
    // backslash-escaped quote inside '…' must not either.
    for (let i = 0; i < src.length; i++) {
      const q = src[i];
      if (q !== '"' && q !== "'" && q !== '`') continue;
      // (a quote right after a backslash is part of the previous literal: the scanner skips it below)
      if (i > 0 && src[i - 1] === '\\') continue;
      let j = i + 1;
      let body = '';
      let ok = false;
      while (j < src.length) {
        const c = src[j];
        if (c === '\\') { body += c + (src[j + 1] || ''); j += 2; continue; }
        if (c === q) { ok = true; break; }
        if (c === '\n') break; // an unterminated literal: skip it
        body += c;
        j++;
      }
      if (!ok) continue;
      i = j;
      const s = unescape(body).trim();
      if (!/^[A-Z]/.test(s) || !/[a-z]{3}/.test(s) || /^[A-Z_]+$/.test(s) || /\$\{/.test(s)) continue;
      if (CODE.test(s) || dict[s]) continue;
      if (!missing.has(s)) missing.set(s, f);
    }
  }
  return [...missing.entries()].map(([text, file]) => ({ text, file }));
}

const pools = Object.keys(FIELDS);
const report = pools.map(reportPool);
const ui = reportUi();
if (jsonOut) {
  process.stdout.write(JSON.stringify({ pools: report, uiMissing: ui }, null, 2) + '\n');
} else {
  console.log('Russian coverage by bank (source records → Russian versions)\n');
  console.log('bank'.padEnd(15) + 'source'.padStart(7) + 'ru'.padStart(7) + 'exc'.padStart(5) + 'missing'.padStart(9) + 'incomplete'.padStart(12) + 'structure'.padStart(11));
  for (const r of report) {
    console.log(r.pool.padEnd(15) + String(r.source).padStart(7) + String(r.translated).padStart(7) + String(r.exceptions).padStart(5) +
      String(r.missing.length).padStart(9) + String(r.incomplete.length).padStart(12) + String(r.badStructure.length).padStart(11));
  }
  const totals = report.reduce((a, r) => ({ source: a.source + r.source, translated: a.translated + r.translated, missing: a.missing + r.missing.length }), { source: 0, translated: 0, missing: 0 });
  console.log(`\ntotal: ${totals.translated}/${totals.source} records have a Russian version (${(100 * totals.translated / Math.max(1, totals.source)).toFixed(1)}%)`);
  const bad = report.filter((r) => r.missing.length || r.incomplete.length || r.badStructure.length || r.unknown.length || r.conflicts.length);
  for (const r of bad) {
    if (r.missing.length) console.log(`\n${r.pool}: ${r.missing.length} missing, e.g. ${r.missing.slice(0, 5).join(', ')}`);
    if (r.incomplete.length) console.log(`${r.pool}: ${r.incomplete.length} incomplete, e.g. ${JSON.stringify(r.incomplete.slice(0, 3))}`);
    if (r.badStructure.length) console.log(`${r.pool}: ${r.badStructure.length} structure problems, e.g. ${JSON.stringify(r.badStructure.slice(0, 3))}`);
    if (r.unknown.length) console.log(`${r.pool}: ${r.unknown.length} unknown ids, e.g. ${r.unknown.slice(0, 5).join(', ')}`);
    if (r.conflicts.length) console.log(`${r.pool}: ${r.conflicts.length} conflicts, e.g. ${JSON.stringify(r.conflicts.slice(0, 3))}`);
  }
  console.log(`\nUI: ${ui.length} English strings the screens render have no Russian dictionary entry`);
  for (const u of ui.slice(0, 40)) console.log(`  ${u.file.padEnd(18)} ${u.text}`);
}
const failed = report.some((r) => r.missing.length || r.incomplete.length || r.badStructure.length || r.unknown.length || r.conflicts.length);
process.exit(failed ? 1 : 0);
