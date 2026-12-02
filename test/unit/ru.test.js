'use strict';
/* Русский язык игры: комната, меню, банки, проверка ответов, приватность.
 * Russian: the room setting, every bank's draws, answer checks, and what must stay untranslated. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { startServer, until, once, makeHost, makePlayer, tmpDir, QUICK } = require('../helpers');
const library = require('../../games/library');

const ROOT = path.join(__dirname, '../..');
const ruPool = (/** @type {string} */ n) => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'games/data/ru', n + '.json'), 'utf8')); } catch (e) { return []; }
};
/** Does this text contain a Cyrillic letter? */
const cyr = (/** @type {string} */ s) => /[\u0400-\u04FF]/.test(s);

test('the Russian content layer is up to date and covers every shipped record', () => {
  // A stale games/data/ru means someone edited content-src/ru and forgot to build.
  execFileSync('python3', [path.join(ROOT, 'tools/build-ru-content.py'), '--check'], { cwd: ROOT });
  const report = JSON.parse(execFileSync('node', [path.join(ROOT, 'tools/ru-coverage.js'), '--json'], { cwd: ROOT, encoding: 'utf8' }));
  for (const p of report.pools) {
    assert.strictEqual(p.missing.length, 0, `${p.pool}: ${p.missing.length} records without Russian`);
    assert.strictEqual(p.incomplete.length, 0, `${p.pool}: incomplete fields`);
    assert.strictEqual(p.badStructure.length, 0, `${p.pool}: ${JSON.stringify(p.badStructure.slice(0, 3))}`);
    assert.strictEqual(p.conflicts.length, 0, `${p.pool}: ${JSON.stringify(p.conflicts.slice(0, 3))}`);
    assert.strictEqual(p.unknown.length, 0, `${p.pool}: unknown ids`);
  }
  assert.strictEqual(report.uiMissing.length, 0, `UI strings without Russian: ${JSON.stringify(report.uiMissing.slice(0, 5))}`);
});

test('Russian cards are real Russian: prompts, answers and categories', () => {
  for (const name of ['punchline', 'mostlikely', 'majority', 'telephone', 'confessions', 'crush-openers', 'crush-replies']) {
    const rows = ruPool(name);
    assert.ok(rows.length > 0, `${name}: Russian rows`);
    const cyrRows = rows.filter((r) => cyr(r.text)).length;
    assert.ok(cyrRows / rows.length > 0.97, `${name}: only ${cyrRows}/${rows.length} Russian prompts have Cyrillic`);
    for (const r of rows) assert.strictEqual(r.lang, 'ru');
  }
  for (const q of ruPool('trivia')) {
    assert.ok(cyr(q.q), `trivia: ${q.q}`);
    assert.ok(cyr(q.cat), `trivia category: ${q.cat}`);
    assert.ok(q.choices.every((/** @type {string} */ c) => c.trim()), 'no empty choices');
    assert.ok(q.correct >= 0 && q.correct < q.choices.length);
  }
  const deep = ruPool('deepend');
  assert.ok(deep.length > 0);
  for (const d of deep) {
    assert.ok(cyr(d.q));
    assert.ok(d.answers.every((/** @type {any[]} */ a) => Array.isArray(a) && typeof a[0] === 'number' && typeof a[1] === 'string'), 'tier kept');
  }
  const imp = ruPool('imposter');
  for (const x of imp) assert.ok(x.words.includes(x.word), 'the secret word is in its list');
});

test('a Russian room draws Russian; an English or French room never draws it', async () => {
  const srv = await startServer({ RUMPUS_DATA_DIR: tmpDir() });
  try {
    for (const lang of ['ru', 'en', 'fr']) {
      const h = await makeHost(srv);
      for (const n of ['Аня', 'Боря', 'Вера']) await makePlayer(srv, h.code, n);
      await until(() => h.state.players.length === 3, 'joined');
      h.emit('host:settings', { lang });
      await until(() => h.state.settings.lang === lang, 'lang set');
      h.emit('host:startGame', { gameId: 'mostlikely' });
      const v = await h.phase('ml-vote');
      const prompt = String(v.gameState.prompt);
      assert.strictEqual(cyr(prompt), lang === 'ru', `${lang}: ${prompt}`);
    }
  } finally { await srv.stop(); }
});

test('every game with a bank deals Russian cards in a Russian room (and never an English one)', () => {
  // Direct draws through the library: the same code path the games use.
  const cases = [
    ['punchline', 6], ['mostlikely', 1], ['majority', 1], ['telephone', 6], ['confessions', 1],
    ['crush-openers', 4], ['crush-replies', 3], ['trivia', 1], ['fibbage', 1], ['closest', 1],
    ['deepend', 1], ['imposter', 1], ['cah-black', 1], ['cah-white', 5],
  ];
  for (const [name, n] of cases) {
    const drawn = library.draw(name, n, { lang: 'ru', spicy: true });
    assert.strictEqual(drawn.length, n, `${name}: drew ${drawn.length} of ${n}`);
    for (const item of drawn) {
      assert.strictEqual(item.lang, 'ru', `${name}: ${JSON.stringify(item).slice(0, 80)}`);
      // The generated layer tags its rows 'ru:<source id>'. A house's own pack (content/<pool>.json)
      // is Russian too and keeps its hashed 'c…' id (games/library.js normalizeCustom).
      assert.ok(/^(ru:|c)/.test(String(item.id)), `${name}: id ${item.id}`);
    }
  }
  // The English and French rooms are untouched by the Russian layer.
  for (const item of library.draw('punchline', 20, { lang: 'en', spicy: true })) assert.notStrictEqual(item.lang, 'ru');
  for (const item of library.draw('punchline', 20, { lang: 'fr', spicy: true })) assert.notStrictEqual(item.lang, 'ru');
});

test('a Russian room with too few Russian cards refuses to start instead of dealing English ones', async () => {
  // The check itself: a draw of 4 from a deck with one Russian card cannot be filled.
  const { contentDir } = require('../helpers');
  const dir = contentDir({ 'crush-openers': [{ text: 'Только одна записка', lang: 'ru' }] });
  const srv = await startServer({ RUMPUS_DATA_DIR: tmpDir(), RUMPUS_CONTENT_DIR: dir, RUMPUS_CONTENT_MODE: 'replace' });
  try {
    const h = await makeHost(srv);
    for (const n of ['Аня', 'Боря', 'Вера', 'Гриша']) await makePlayer(srv, h.code, n);
    await until(() => h.state.players.length === 4, 'joined');
    h.emit('host:settings', { lang: 'ru' });
    await until(() => h.state.settings.lang === 'ru', 'lang set');
    /** @type {any} */
    let told = null;
    h.sock.on('room:event', (/** @type {any} */ ev) => { if (ev.type === 'noContent') told = ev; });
    h.emit('host:startGame', { gameId: 'crush' });
    await until(() => told, 'the TV was told there are not enough Russian cards');
    assert.ok(told.banks.some((/** @type {any} */ b) => b.pool === 'crush-openers' && b.have < b.want), JSON.stringify(told.banks));
    assert.strictEqual(h.state.phase, 'lobby', 'the game did not start');
    // The game list still says the bank has Russian rows (the TV shows no "EN" badge): the deck is
    // Russian, just too small for this game — which is exactly why it refused to start.
    const crush = h.state.availableGames.find((/** @type {any} */ g) => g.id === 'crush');
    assert.strictEqual(crush.contentLang, 'ru');
  } finally { await srv.stop(); }
});

test('the room language is per room, survives a restart, and only supported values are accepted', async () => {
  const dataDir = tmpDir();
  const srv = await startServer({ RUMPUS_DATA_DIR: dataDir });
  let code = '';
  let hostToken = '';
  try {
    const a = await makeHost(srv);
    const b = await makeHost(srv);
    code = a.code;
    hostToken = a.hostToken;
    a.emit('host:settings', { lang: 'ru' });
    await until(() => a.state.settings.lang === 'ru', 'ru set');
    assert.strictEqual(b.state.settings.lang, 'en', 'the other room did not change');
    a.emit('host:settings', { lang: 'de' }); // not supported
    await new Promise((r) => setTimeout(r, 50));
    assert.strictEqual(a.state.settings.lang, 'ru', 'an unsupported language is refused');
    // The room save is debounced (core/rooms.js saveRooms): let it write before the restart.
    await new Promise((r) => setTimeout(r, 700));
  } finally { await srv.stop(); }
  // A restart brings the room back with its language (the save is written on change).
  const again = await startServer({ RUMPUS_DATA_DIR: dataDir });
  try {
    const sock = again.connect();
    await once(sock, 'connect');
    /** @type {any} */
    let state = null;
    sock.on('room:stateUpdate', (/** @type {any} */ st) => { state = st; });
    sock.emit('host:resume', { code, hostToken });
    await until(() => state && state.code === code, 'the saved room came back');
    assert.strictEqual(state.settings.lang, 'ru', 'the saved room kept its language');
  } finally { await again.stop(); }
});

test('RUMPUS_LANG=ru starts a new room in Russian; the default stays English', async () => {
  const srv = await startServer({ RUMPUS_DATA_DIR: tmpDir(), RUMPUS_LANG: 'ru' });
  try {
    const h = await makeHost(srv);
    await until(() => h.state, 'the room state arrived');
    assert.strictEqual(h.state.settings.lang, 'ru');
  } finally { await srv.stop(); }
  const plain = await startServer({ RUMPUS_DATA_DIR: tmpDir() });
  try {
    const h = await makeHost(plain);
    await until(() => h.state, 'the room state arrived');
    assert.strictEqual(h.state.settings.lang, 'en');
  } finally { await plain.stop(); }
});

test('players type Russian: nicknames and answers are never translated', async () => {
  const srv = await startServer({ RUMPUS_DATA_DIR: tmpDir() });
  try {
    const h = await makeHost(srv);
    const p1 = await makePlayer(srv, h.code, 'Ready');
    const p2 = await makePlayer(srv, h.code, 'Ёж');
    await makePlayer(srv, h.code, 'Аня'); // Campfire Quips needs three
    await until(() => h.state.players.length === 3, 'joined');
    h.emit('host:settings', { lang: 'ru' });
    await until(() => h.state.settings.lang === 'ru', 'ru');
    assert.deepStrictEqual(h.state.players.map((/** @type {any} */ p) => p.nickname).sort(), ['Ready', 'Аня', 'Ёж'].sort());
    h.emit('host:startGame', { gameId: 'quiplash' });
    const v = await p1.phase('answering');
    assert.ok(cyr(String(v.gameState.prompt)), `the prompt is Russian: ${v.gameState.prompt}`);
    p1.submit({ text: 'Ёж в тумане' });
    await until(() => h.state.gameState.submittedCount === 1, 'answer taken');
    assert.deepStrictEqual(h.state.players.map((/** @type {any} */ p) => p.nickname).sort(), ['Ready', 'Аня', 'Ёж'].sort(), 'names unchanged');
    p2.submit({ text: 'Ready, set, go' });
    await until(() => h.state.gameState.submittedCount === 2, 'second answer');
  } finally { await srv.stop(); }
});

test('The Deep End matches Russian answers: ё/е, case endings, spacing — but not another word', () => {
  const DeepEnd = require('../../games/deepend');
  const chart = DeepEnd.chartOf({
    id: 'ru-t', q: 'Назовите фрукт',
    answers: [[0, 'яблоко'], [0, 'банан'], [1, 'манго'], [2, 'груша'], [3, 'киви'], [4, 'дуриан'], [2, 'абрикос']],
  });
  /** @param {string} t */
  const tier = (t) => { const m = DeepEnd.lookup(chart, t); return m ? m.tier : null; };
  assert.strictEqual(tier('яблоко'), 0);
  assert.strictEqual(tier('ЯБЛОКО'), 0, 'case');
  assert.strictEqual(tier('яблока'), 0, 'genitive');
  assert.strictEqual(tier('яблоком'), 0, 'instrumental');
  assert.strictEqual(tier('груши'), 2);
  assert.strictEqual(tier('абрикосы'), 2, 'plural');
  assert.strictEqual(tier('  киви '), 3, 'spaces');
  assert.strictEqual(tier('апельсин'), null, 'a different fruit is not on the chart');
  // ё and е are the same letter for a player typing fast.
  const chart2 = DeepEnd.chartOf({ id: 'ru-t2', q: 'q', answers: [[0, 'ёж']] });
  assert.ok(DeepEnd.lookup(chart2, 'еж'), 'еж finds ёж');
  assert.ok(DeepEnd.lookup(chart2, 'ЁЖ'), 'ЁЖ finds ёж');
});

test('Closest Cast reads a Russian decimal comma', () => {
  const Closest = require('../../games/closest');
  assert.strictEqual(Closest.parseGuess('3,5', 'ru'), 3.5);
  assert.strictEqual(Closest.parseGuess('42,195', 'ru'), 42.195);
  assert.strictEqual(Closest.parseGuess('1 234,5', 'ru'), 1234.5);
  assert.strictEqual(Closest.parseGuess('3,785', 'en'), 3785, 'English still reads a thousands comma');
});

test('rarity (The Deep End dive depth) never guesses for Russian words', () => {
  const rarity = require('../../games/rarity');
  assert.strictEqual(rarity.isEnglish('золотистый ретривер'), false);
  assert.strictEqual(rarity.offChartTier('золотистый ретривер'), 3, 'no English list entry: the middle tier');
  assert.ok(rarity.isEnglish('golden retriever'));
});

test('the Russian narrator: the server reports whether it has a Russian voice', async () => {
  const srv = await startServer({ RUMPUS_DATA_DIR: tmpDir() });
  try {
    const r = await fetch(`${srv.url}/api/voice`);
    const v = await r.json();
    assert.strictEqual(typeof v.ru, 'boolean', 'the TV is told whether the server can speak Russian');
    // Text goes in the body, never the URL (player names and prompts must not land in a log).
    const post = await fetch(`${srv.url}/api/voice/ru`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Привет' }) });
    assert.ok([200, 503].includes(post.status), `status ${post.status}`);
    const empty = await fetch(`${srv.url}/api/voice/ru`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: '   ' }) });
    assert.strictEqual(empty.status, 400, 'empty text is refused');
    const viaGet = await fetch(`${srv.url}/api/voice/say?lang=ru&t=x`);
    assert.strictEqual(viaGet.status, 400, 'the English endpoint refuses a Russian request');
  } finally { await srv.stop(); }
});

test('a nickname is never translated, not even behind an emoji or on the podium', () => {
  // The first proof in the task: a player called "Ready" stays "Ready" in a Russian room.
  const g = /** @type {any} */ (globalThis);
  g.window = g.window || {};
  g.window.Rumpus = g.window.Rumpus || {};
  g.MutationObserver = g.MutationObserver || class { observe() {} disconnect() {} };
  g.document = g.document || { body: { nodeType: 1, closest: () => null, getAttribute: () => null }, documentElement: { lang: 'en' }, querySelectorAll: () => [] };
  if (!g.window.Rumpus.i18n) require('../../public/i18n.js');
  const i18n = g.window.Rumpus.i18n;
  // The translator knows who is in the room (public/common.js setState).
  g.window.Rumpus.getState = () => ({ players: [{ nickname: 'Ready' }, { nickname: 'Ёж' }] });
  i18n.setLang('ru');
  assert.strictEqual(i18n.tr('Ready'), null, 'the bare nickname');
  assert.strictEqual(i18n.tr('👑 Ready'), null, 'a nickname behind the crown');
  assert.strictEqual(i18n.tr('🎲 Surprise us'), '🎲 Удиви нас', 'a real label still translates');
  assert.strictEqual(i18n.tr('Выбери игру'), null, 'Russian text is left alone');
  i18n.setLang('en');
  g.window.Rumpus.getState = undefined;
});

test('bots play every game to the end in a Russian room (no crash, no stuck screen)', { timeout: 900000 }, async () => {
  // The same route the project uses for its own bot playthrough (test/unit/bots.test.js), but in a
  // Russian room: it catches a game that cannot deal Russian cards or a renderer that throws on them.
  // The project's own fast timings (test/helpers.js QUICK): every game's clocks, rhythm included.
  const srv = await startServer({ ...QUICK, RUMPUS_DATA_DIR: tmpDir() });
  try {
    const h = await makeHost(srv);
    h.emit('host:settings', { lang: 'ru' });
    await until(() => h.state && h.state.settings.lang === 'ru', 'the room is Russian');
    h.emit('host:addBots', { count: 6, speed: 20 });
    await until(() => h.state.players.length === 6, 'six bots');
    const ids = h.state.availableGames.map((/** @type {{ id: string }} */ g) => g.id);
    const played = [];
    for (const id of ids) {
      h.emit('host:startGame', { gameId: id });
      await until(() => h.state.gameState && h.state.gameState.gameId === id && h.state.phase !== 'lobby', `${id} started`, 20000);
      await until(() => h.state.phase === 'gameover', `${id} reached its final scores (stuck at ${h.state.phase})`, 180000);
      played.push(id);
      h.emit('host:endGame');
      await until(() => h.state.phase === 'lobby', 'back to the lobby', 20000);
    }
    assert.deepStrictEqual(played, ids, 'every game on offer was played');
  } finally { await srv.stop(); }
});
