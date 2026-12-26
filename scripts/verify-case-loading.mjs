import assert from 'node:assert/strict';
import { launch } from 'puppeteer-core';

export async function verifyCaseLoading(baseUrl) {
  const browser = await launch({ channel: 'chrome', headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const locale of ['zh', 'en']) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.setDefaultTimeout(15000);
      await page.setViewport({ width: 768, height: 1024 });
      await page.setCacheEnabled(false);
      const url = baseUrl + '/' + locale + '/work/manufacturing-copilot';
      // Check the readable response independently of the interactive app.
      await page.setJavaScriptEnabled(false);
      await page.goto(url);
      const readHeading = () => page.evaluate(() => {
        const title = document.querySelector('h1');
        const text = document.querySelector('.pd-subtitle');
        return [title.innerText, text.innerText, Math.round(title.getBoundingClientRect().left)];
      });
      await page.waitForSelector('.pd-opening h1', { visible: true });
      assert.equal(await page.$eval('#prerendered-content', (el) => getComputedStyle(el).opacity), '1');
      const initial = await readHeading();
      assert.ok(initial[0].includes('Copilot') && initial[1].length > 20);
      await page.setJavaScriptEnabled(true);
      await page.evaluateOnNewDocument(() => {
        const paints = [];
        window.casePaints = paints;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) paints.push([e.element?.className, e.size, Math.round(e.startTime)]);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });
      await page.reload();
      await page.waitForSelector('#project-demo .copilot-body', { visible: true });
      assert.deepEqual(await readHeading(), initial, 'Case changed during startup');
      assert.ok(await page.evaluate(() =>
        !document.querySelector('#prerendered-content, #case-opening-styles') &&
        document.querySelector('link[rel="stylesheet"][href*="/assets/index-"]')?.sheet &&
        parseFloat(getComputedStyle(document.querySelector('.pd-topbar')).paddingTop) > 0 &&
        document.documentElement.scrollWidth <= innerWidth
      ), 'Full case styles did not take over cleanly');
      console.log(locale, 'Case paint elements', await page.evaluate(() => window.casePaints));
      await page.locator('[data-demo-play]').click();
      await page.waitForSelector('#project-demo .copilot-workspace-tabs', { visible: true });
      await page.locator('.project-demo-close').click();
      await page.waitForSelector('[data-demo-play]', { visible: true });
      assert.deepEqual(errors, []);
      await page.close();
      console.log(locale, 'Copilot passed: static text, styled case, open and close demo');
    }
  } finally {
    await browser.close();
  }
}
