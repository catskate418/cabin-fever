/*
 * A real-browser sweep over every game in a Russian room: the TV starts each one and the phones play
 * it to its end (bots would skip the phone pages, which is what this checks). Reports, per game, that
 * it started, reached its result, showed Russian text and threw no page error.
 *
 *   node test/manual/ru-games-sweep.js [baseUrl] [gameIds,comma,separated]
 *
 * Not part of `npm test` (needs Playwright and a running server).
 */
'use strict';
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8112';
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const GAMES = ONLY || ['trivia', 'fibbage', 'closest', 'majority', 'mostlikely', 'imposter', 'twotruths',
  'telephone', 'minigames', 'looncall', 'lantern', 'storm', 'crush', 'cah', 'deepend'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Text a phone should type on its current screen (whatever the game asks). */
const ANSWER = 'Ёж в тумане';

/** Play one game in a fresh browser; returns its row. @param {string} game */
async function playOne(game) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const tvCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const tv = await tvCtx.newPage();
  /** @type {string[]} */
  const tvErrors = [];
  tv.on('pageerror', (e) => tvErrors.push(String(e)));
  await tv.goto(`${BASE}/host`);
  await tv.click('#start-overlay');
  await tv.waitForFunction(() => document.querySelectorAll('.game-pick').length > 0, null, { timeout: 15000 });
  const code = await tv.textContent('#room-code');
  await tv.click('.more-btn');
  await tv.selectOption('#set-lang', 'ru');
  await tv.waitForFunction(() => document.documentElement.lang === 'ru', null, { timeout: 10000 });
  await tv.click('.more-close');

  /** @type {import('playwright').Page[]} */
  const phones = [];
  for (const name of ['Аня', 'Боря', 'Вера', 'Гриша']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', () => {});
    await page.goto(`${BASE}/play?code=${code}`);
    await page.fill('#nick-input', name);
    await page.click('#join-form button[type=submit]');
    await page.waitForSelector('#game-view:not([hidden])', { timeout: 15000 });
    phones.push(page);
  }
  await tv.waitForFunction(() => document.querySelectorAll('.lobby-crew figure').length === 4, null, { timeout: 15000 });

  const row = { game, started: false, ended: false, russian: false, note: '' };
    // Wait for the shelf itself (a screen wipe replaces the whole screen for a moment).
    await tv.waitForFunction(() => document.querySelectorAll('.game-pick').length > 0, null, { timeout: 15000 }).catch(() => {});
    const pick = await tv.$(`.game-pick[data-game-id="${game}"]`);
    if (!pick) {
      row.note = 'no cartridge (' + JSON.stringify(await tv.evaluate(() => ({
        phase: document.getElementById('phase-view').dataset.phase,
        picking: document.body.classList.contains('picking'),
        shelf: document.querySelectorAll('.game-pick').length,
      }))) + ')';
      await browser.close();
      return row;
    }
    if (await pick.getAttribute('aria-disabled') === 'true') { row.note = 'locked (needs players)'; await browser.close(); return row; }
    await pick.click();
    // Wait for the game's first screen, then play it: every phone taps what it can, the TV skips
    // timers when nothing is left to do. The point is the Russian screens and that it reaches an end.
    // Wait for the game's first screen: the menu keeps `picking` until the game's state arrives.
    await tv.waitForFunction(() => !document.body.classList.contains('picking') || /gameover/.test(document.getElementById('phase-view').dataset.phase || ''), null, { timeout: 30000 }).catch(() => {});
    const t0 = Date.now();
    let sawGame = false;
    let sawText = '';
    while (Date.now() - t0 < 150000) {
      const state = await tv.evaluate(() => ({
        phase: document.getElementById('phase-view').dataset.phase,
        text: document.getElementById('phase-view').textContent,
        inGame: !document.body.classList.contains('picking'),
      }));
      if (!state.inGame && sawGame) break; // back on the menu (the game ended or was refused)
      if (!sawGame && state.phase && state.phase !== 'lobby') { sawGame = true; row.started = true; }
      if (!sawText) sawText = state.text;
      if (state.phase === 'gameover') { row.ended = true; row.russian = /[а-яё]/i.test(state.text); break; }
      for (const page of phones) {
        const filled = await page.evaluate((answer) => {
          const input = document.querySelector('#game-view form.text-form input, #game-view form.number-form input');
          if (input) { input.value = answer; return 'typed'; }
          const send = document.querySelector('#game-view [data-send]:not([disabled])');
          if (send) { send.click(); return 'tapped'; }
          const pad = document.querySelector('#game-view canvas[data-touch], #game-view #pad');
          if (pad) { const r = pad.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
          return null;
        }, ANSWER).catch(() => null);
        if (filled && typeof filled === 'object') await page.mouse.click(filled.x, filled.y).catch(() => {});
        else if (filled === 'typed') await page.evaluate(() => { const f = document.querySelector('#game-view form'); if (f) f.requestSubmit ? f.requestSubmit() : f.submit(); }).catch(() => {});
        await sleep(120);
      }
      await sleep(600);
    }
    if (!row.ended && sawGame) {
      // Nothing to tap any more (a reveal, a timer): let the TV's Skip move it on.
      await tv.evaluate(() => { const b = document.querySelector('[data-act="skip"]'); if (b && !b.disabled) b.click(); }).catch(() => {});
      await sleep(1500);
      const phase = await tv.evaluate(() => document.getElementById('phase-view').dataset.phase).catch(() => '');
      row.ended = phase === 'gameover';
      row.note = `stopped at ${phase}`;
    }
    if (!row.started) row.note = row.note || 'did not start';
    row.russian = row.russian || /[а-яё]/i.test(sawText);
    // Back to the shelf for the next game: the scores screen has "Choose the next game", a game still
    // running has End.
    const onScores = await tv.evaluate(() => document.getElementById('phase-view').dataset.phase === 'gameover');
    if (!onScores) {
      // End asks first (a TV dialog: Cancel is focused, so pick Yes).
      await tv.evaluate(() => { const b = document.querySelector('[data-act="end"]'); if (b) b.click(); });
      await tv.waitForSelector('.tv-ask[open] .tv-ask-yes', { timeout: 5000 }).catch(() => {});
      await tv.evaluate(() => { const b = document.querySelector('.tv-ask .tv-ask-yes'); if (b) b.click(); });
      await tv.waitForSelector('.tv-ask', { state: 'detached', timeout: 5000 }).catch(() => {});
    }
    // After End: the scores, with "Choose the next game" — press it to get the shelf back.
    await tv.waitForFunction(() => document.getElementById('phase-view').dataset.phase === 'gameover', null, { timeout: 15000 }).catch(() => {});
    await tv.evaluate(() => { const b = document.querySelector('[data-act="picknext"]'); if (b) b.click(); });
    await tv.waitForFunction(() => document.querySelectorAll('.game-pick').length > 0, null, { timeout: 15000 }).catch(() => {});
    await sleep(700);
    if (tvErrors.length) row.note += ` | page error: ${tvErrors[0].slice(0, 80)}`;
  await browser.close();
  return row;
}

(async () => {
  /** @type {{game: string, started: boolean, ended: boolean, russian: boolean, note: string}[]} */
  const report = [];
  for (const game of GAMES) {
    const row = await playOne(game);
    report.push(row);
    console.log(`${row.started ? '▶' : '✕'} ${game.padEnd(11)} started=${row.started} ended=${row.ended} russian=${row.russian} ${row.note}`);
  }
  const bad = report.filter((r) => !r.started || !r.ended);
  console.log(`\n${report.length - bad.length}/${report.length} games started and finished`);
  if (bad.length) console.log('not finished: ' + bad.map((r) => `${r.game} (${r.note})`).join('; '));
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
