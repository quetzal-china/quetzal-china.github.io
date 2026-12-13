// Optional browser regression. Requires playwright-core and an installed Chromium browser.
// node tools/verify-interaction.cjs [--published]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const home = path.join(__dirname, '..', 'index.html');
const url = process.argv.includes('--published') ? 'https://quetzal-china.github.io/' : pathToFileURL(home).href;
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
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', req => errors.push(new URL(req.url()).pathname));
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    assert.equal(await page.locator('script[src*="entry.js"]').getAttribute('src'), revision);
    await page.waitForSelector('.nav [data-action=atlas]', { timeout: 5000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => image.decode()));
    });

    // An offline first visit to every panel must work. No earlier hover to warm up the code.
    page.on('request', req => {
      if (!req.url().startsWith('data:')) requests.push(new URL(req.url()).pathname);
    });
    await context.setOffline(true);
    const press = selector => mobile ? page.tap(selector) : page.click(selector);
    if (mobile) await press('.lang');
    for (const [selector, target] of panels) {
      await page.evaluate(target => {
        window.firstPress = false;
        window.addEventListener('click', () => {
          window.firstPress = !!document.querySelector(target)?.closest('dialog[open]');
        }, { once: true });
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
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(requests, [], 'An interaction required a download');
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
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
