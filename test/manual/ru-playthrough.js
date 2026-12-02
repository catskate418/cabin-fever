/*
 * A real-browser Russian play-through: TV + three phones, a full Campfire Quips game, in a genuine
 * Chromium (not a simulated DOM). Checks what only a browser shows: requestAnimationFrame drives the
 * 30 fps clock (so screen wipes finish), the Russian fonts load and are used, the TV's narrator really
 * gets Russian audio from the server, and player text is untouched.
 *
 *   node test/manual/ru-playthrough.js [baseUrl]
 *
 * Prints a report and exits non-zero on a failed check. Not part of `npm test` (needs Playwright and a
 * running server); it is the "played in a real browser" evidence for the Russian build.
 */
'use strict';
const { chromium } = require('playwright');

/** A Chromium to drive: Playwright's own download, or any Chromium already on the machine
 * (PLAYWRIGHT_CHROMIUM=/path/to/binary), so the check runs without a fresh 300 MB download. */
function launch() {
  const exe = process.env.PLAYWRIGHT_CHROMIUM;
  return chromium.launch(exe ? { executablePath: exe } : {});
}

const BASE = process.argv[2] || 'http://127.0.0.1:8112';
const results = [];
/** @param {string} name @param {boolean} ok @param {string} [detail] */
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}
/** @param {import('playwright').Page} page @param {number} ms */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await launch();
  const tvCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const tv = await tvCtx.newPage();
  /** @type {string[]} */
  const tvErrors = [];
  tv.on('pageerror', (e) => tvErrors.push(String(e)));
  await tv.goto(`${BASE}/host`);
  await tv.waitForSelector('#phase-view');
  // The clock is the thing the in-app browser lacked: prove rAF runs here.
  const frames = await tv.evaluate(() => new Promise((res) => {
    let n = 0; const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < 600) requestAnimationFrame(tick); else res(n); };
    requestAnimationFrame(tick);
    setTimeout(() => res(n), 1500);
  }));
  check('the TV animation clock runs (requestAnimationFrame)', frames > 5, `${frames} frames in 0.6 s`);

  await tv.click('#start-overlay');
  await tv.waitForFunction(() => document.querySelectorAll('.game-pick').length > 0, null, { timeout: 15000 });
  const code = await tv.textContent('#room-code');

  // Three phones, each a real Chromium page.
  /** @type {{name: string, page: import('playwright').Page}[]} */
  const phones = [];
  for (const name of ['Ready', 'Ёж', 'Аня']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/play?code=${code}`);
    await page.fill('#nick-input', name);
    await page.click('#join-form button[type=submit]');
    await page.waitForSelector('#game-view:not([hidden])', { timeout: 15000 });
    phones.push({ name, page });
  }
  await tv.waitForFunction(() => document.querySelectorAll('.lobby-crew figure').length === 3, null, { timeout: 15000 });
  check('three phones joined with their own names', true);

  // Switch the room to Russian through the real settings control.
  await tv.click('.more-btn');
  await tv.waitForSelector('.settings-more:not([hidden])');
  await tv.selectOption('#set-lang', 'ru');
  await tv.waitForFunction(() => document.documentElement.lang === 'ru' && /Выбери игру/.test(document.getElementById('phase-view').textContent), null, { timeout: 10000 });
  const tvState = await tv.evaluate(() => ({
    names: [...document.querySelectorAll('.lobby-crew figure')].map((f) => f.textContent.trim()),
    font: getComputedStyle(document.body).fontFamily,
    title: document.querySelector('.retro-title').textContent,
    shelf: [...document.querySelectorAll('.game-pick .game-name')].map((n) => n.textContent).slice(0, 4),
  }));
  check('the TV is Russian and uses the Cyrillic pixel font', /Cabin Pixel/.test(tvState.font), tvState.font);
  check('nicknames are untouched (Ready, Ёж, Аня)', tvState.names.join('|') === 'Ready|Ёж|Аня', tvState.names.join('|'));
  check('the shelf shows Russian game names', /Шутки у костра/.test(tvState.shelf.join(' ')), tvState.shelf.join(' / '));

  const fontLoaded = await tv.evaluate(async () => {
    await document.fonts.load('22px "Cabin Pixel"', 'Ёж Щука');
    return document.fonts.check('22px "Cabin Pixel"', 'Ёж Щука');
  });
  check('the Cyrillic font file really loads and covers Ёж Щука', fontLoaded);

  // ⚙ Settings must not overlap itself in Russian: every control stays inside its column and the
  // panel stays inside the screen (long Russian labels used to spill into the next column).
  const layout = await tv.evaluate(() => {
    const box = document.querySelector('.settings-more');
    const b = box.getBoundingClientRect();
    const bad = [...box.querySelectorAll('label, select, button, h3, small, a')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && (r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1);
    }).map((el) => el.tagName + ':' + el.textContent.replace(/\s+/g, ' ').trim().slice(0, 24));
    const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length;
    return { bad, cols, fits: box.scrollHeight <= box.clientHeight + 2 };
  });
  check('the Russian ⚙ Settings panel has no overlapping controls', layout.bad.length === 0, JSON.stringify(layout.bad.slice(0, 3)));
  check('the Russian ⚙ Settings panel fits its screen', layout.fits, `${layout.cols} columns`);
  await tv.click('.more-close');
  // Phones follow the room's language.
  await phones[0].page.waitForFunction(() => document.documentElement.lang === 'ru' && /Ты в игре/.test(document.getElementById('game-view').textContent), null, { timeout: 10000 });
  const phoneText = await phones[0].page.textContent('#game-view');
  check('a phone switched to Russian without reloading', /Ты в игре/.test(phoneText), phoneText.replace(/\s+/g, ' ').trim().slice(0, 80));

  // The narrator: ask the TV to say a Russian line and watch the audio actually come back.
  const audio = await tv.evaluate(async () => {
    const seen = [];
    const realFetch = window.fetch;
    window.fetch = async (...a) => { const r = await realFetch(...a); seen.push({ url: String(a[0]), status: r.status, body: a[1] && a[1].body ? String(a[1].body) : '' }); return r; };
    window.Rumpus.host.setEnabled(true);
    window.Rumpus.host.say('Ёж набрал двадцать одно очко. Раунд два из пяти!');
    await new Promise((r) => setTimeout(r, 5000));
    window.fetch = realFetch;
    return seen.filter((x) => x.url.includes('/api/voice/ru'));
  });
  check('the TV asks the server for Russian speech (text in the body, not the URL)', audio.length > 0 && audio.every((a) => a.body.includes('speaker')), JSON.stringify(audio.slice(0, 1)).slice(0, 200));
  check('the Russian voice answers 200 with audio', audio.some((a) => a.status === 200), audio.map((a) => a.status).join(','));
  // Every line the narrator was given had Cyrillic: no English text reached the Russian voice.
  const spoken = audio.map((a) => { try { return JSON.parse(a.body).text; } catch (e) { return ''; } }).filter(Boolean);
  check('no English reached the Russian voice', spoken.length > 0 && spoken.every((t) => /[\u0400-\u04FF]/.test(t)), spoken.join(' | ').slice(0, 160));

  // Play Campfire Quips to the end.
  await tv.click('.game-pick[data-game-id="quiplash"]');
  await tv.waitForFunction(() => document.getElementById('phase-view').dataset.phase === 'answering', null, { timeout: 20000 });
  const prompt = await tv.evaluate(() => (document.querySelector('.big-sub') || {}).textContent || '');
  check('the round prompt screen is Russian', /задани|Кто-то/.test(prompt), prompt.replace(/\s+/g, ' ').slice(0, 80));

  // Play by whatever screen each phone is on: answer prompts, then vote on each matchup, until the
  // final scores. (Quips asks two prompts per phone, then runs one matchup per prompt.)
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline) {
    const phase = await tv.evaluate(() => document.getElementById('phase-view').dataset.phase);
    if (phase === 'gameover') break;
    if (phase === 'answering') {
      for (const { name, page } of phones) {
        const form = await page.$('form.text-form input');
        if (!form) continue;
        await form.fill(`Ответ ${name}`);
        await page.click('form.text-form button[type=submit]');
        await sleep(400);
      }
    } else if (phase === 'voting') {
      for (const { page } of phones) {
        const btn = await page.$('.vote-list .vote-btn');
        if (btn) await btn.click().catch(() => {});
        await sleep(250);
      }
    }
    await sleep(900);
  }
  await tv.waitForFunction(() => document.getElementById('phase-view').dataset.phase === 'gameover', null, { timeout: 60000 });
  const final = await tv.evaluate(() => document.getElementById('phase-view').textContent.replace(/\s+/g, ' ').trim().slice(0, 200));
  check('a full Russian Quips game reached its final scores', /итогов|Чемпион|побеждает|очк/i.test(final), final.slice(0, 120));
  check('no page errors on the TV', tvErrors.length === 0, tvErrors.slice(0, 2).join(' | '));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
