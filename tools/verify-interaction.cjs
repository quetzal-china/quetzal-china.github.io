// Optional browser regression. Requires playwright-core and an installed Chromium browser.
// node tools/verify-interaction.cjs [--published]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const home = path.join(__dirname, '..', 'index.html');
const url = process.argv.includes('--published')
  ? 'https://quetzal-china.github.io/'
  : pathToFileURL(home).href;
const revision = fs.readFileSync(home, 'utf8').match(/src="(assets\/entry\.js\?v=[^"]+)"/)[1];
const panels = [
  ['.nav [data-action=profile]', '.pf-contacts a'],
  ['.nav [data-action=projects]', '.st-face'],
  ['.nav [data-action=contributions]', '.mail-letter'],
  ['.nav [data-action=atlas]', '.chart canvas'],
  ['.radio-switch', '.radio-room canvas'],
];

async function check(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport, hasTouch: mobile, isMobile: mobile });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  const films = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'media') films.push(r.url());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (req) => errors.push(new URL(req.url()).pathname));
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    assert.equal(await page.locator('script[src*="entry.js"]').getAttribute('src'), revision);
    await page.waitForSelector('.nav [data-action=atlas]', { timeout: 5000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (image) => image.decode()));
    });

    const press = (selector) => (mobile ? page.tap(selector) : page.click(selector));
    await press('.travel-links [data-action=pv]');
    const film = page.locator('.pv-film');
    await film.waitFor();
    assert.equal(await film.getAttribute('src'), null);
    assert.equal(await film.getAttribute('preload'), 'none');
    for (const key of ['oracle', 'eclipse']) {
      await press('[data-reel="' + key + '"]');
      const stage = page.locator('dialog.vision[open] canvas');
      await stage.waitFor();
      assert.deepEqual(await stage.evaluate((c) => [c.width, c.height]), [960, 540]);
      await press('.vision-exit');
    }
    await page.keyboard.press('Escape');
    assert.deepEqual(films, [], 'Film loaded before pressing Play');
    // An offline first visit to every panel must work. No earlier hover to warm up the code.
    page.on('request', (req) => {
      if (!req.url().startsWith('data:')) requests.push(new URL(req.url()).pathname);
    });
    await context.setOffline(true);
    if (mobile) await press('.lang');
    for (const [selector, target] of panels) {
      await page.evaluate((target) => {
        window.firstPress = false;
        window.addEventListener(
          'click',
          () => {
            window.firstPress = !!document.querySelector(target)?.closest('dialog[open]');
          },
          { once: true },
        );
      }, target);
      await press(selector);
      assert(await page.evaluate(() => window.firstPress), selector + ' deferred first click');
      await page.locator(target).first().waitFor({ state: 'visible', timeout: 2500 });
      await page.keyboard.press('Escape');
      await page.waitForSelector('dialog[open]', { state: 'hidden' });
    }
    for (const sky of ['sunset', 'night', 'day']) {
      await press('button[data-sky=' + sky + ']');
      assert.equal(await page.getAttribute('html', 'data-sky'), sky);
    }
    // Check the actual catalogue and export a postcard without sharing it.
    await press('.travel-links [data-action=album]');
    const cards = await page.evaluate(() => IslandTrips.items());
    assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
    assert(cards.length >= 160);
    assert(cards.every((c) => c.title && c.desc && c.region && c.category));
    await press('.ia-item[data-card-id=harbor-13]');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      press('.ia-download:not(:disabled)'),
    ]);
    const png = fs.readFileSync(await download.path());
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [900, 1200]);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await press('.travel-links [data-action=trips]');
    for (const [tab, id] of ['train', 'arcade', 'ascii', 'diorama'].entries()) {
      await press('.guide-tabs [data-chapter="' + tab + '"]');
      await press('[data-trip="' + id + '"]');
      await page
        .locator('.trip-' + id + ' canvas')
        .first()
        .waitFor({ state: 'attached', timeout: 5000 });
      await page.keyboard.press('Escape');
      assert(await page.evaluate(() => site.top()?.el.classList.contains('trip-guide')));
    }
    await page.keyboard.press('Escape');
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(requests, [], 'An interaction required a download');
    // Replace only the remote response. Check that the original hidden frame
    // stays mounted across the game and is released on user stop.
    await context.setOffline(false);
    await page.route('https://player.bilibili.com/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Music test</title>' }),
    );
    const room = '.travel-links [data-action=records]';
    await press(room);
    const frame = page.locator('body > iframe.rc-stream');
    assert.equal(await frame.count(), 0);
    for (const track of ['home', 'phone']) {
      await press('[data-record=' + track + '] .rc-track');
      const player = await frame.elementHandle();
      assert(await player.evaluate((el) => el.hidden && el.tabIndex < 0));
      assert(await page.locator('.rc-art').isVisible());
      assert.equal(await page.locator('.rc-mv-tools, .rc-remote').count(), 0);
      await press('.trip-music .win-close');
      await press('button[data-sky=night]');
      await press('.cta.gold');
      await page.locator('.expedition').waitFor();
      assert(await player.evaluate((el) => el.isConnected));
      await page.keyboard.press('Escape');
      await press(room);
      assert(await player.evaluate((el) => el === document.querySelector('.rc-stream')));
      await press('.rc-play');
      assert.equal(await frame.count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log(viewport.width, revision, 'All panels opened during the click. Offline, no new requests.');
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
