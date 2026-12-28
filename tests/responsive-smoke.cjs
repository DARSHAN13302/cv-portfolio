'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:4173';
const ROUTES = [
  '/',
  '/resume.html',
  '/evidence.html',
  '/documents.html',
  '/certificates.html',
  '/courses.html',
  '/achievements.html',
  '/activities.html',
  '/education.html',
  '/profiles.html'
];
const VIEWPORTS = [
  { name: 'small-mobile-320', width: 320, height: 740, mobile: true },
  { name: 'mobile-360', width: 360, height: 800, mobile: true },
  { name: 'mobile-390', width: 390, height: 844, mobile: true },
  { name: 'tablet-768', width: 768, height: 1024, mobile: false },
  { name: 'laptop-1024', width: 1024, height: 900, mobile: false },
  { name: 'desktop-1440', width: 1440, height: 1000, mobile: false }
];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const summary = [];

  try {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.mobile,
        hasTouch: viewport.mobile,
        deviceScaleFactor: 1
      });
      const page = await context.newPage();
      const pageErrors = [];
      const consoleErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });

      const routes = viewport.name === 'mobile-390' ? ROUTES : ['/'];
      for (const route of routes) {
        const response = await page.goto(BASE + route, { waitUntil: 'networkidle' });
        assert.ok(response, `No response for ${route} at ${viewport.name}`);
        assert.equal(response.status(), 200, `HTTP status for ${route} at ${viewport.name}`);

        const dimensions = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          visualWidth: window.visualViewport ? window.visualViewport.width : window.innerWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          crossOriginIsolated: window.crossOriginIsolated,
          title: document.title,
          h1Count: document.querySelectorAll('h1').length,
          mainCount: document.querySelectorAll('main').length
        }));

        assert.ok(
          Math.abs(dimensions.visualWidth - viewport.width) <= 1,
          `Unexpected visual viewport width on ${route} at ${viewport.name}: expected=${viewport.width}, visualWidth=${dimensions.visualWidth}, innerWidth=${dimensions.innerWidth}, clientWidth=${dimensions.clientWidth}, scrollWidth=${dimensions.scrollWidth}`
        );
        assert.ok(
          dimensions.scrollWidth <= dimensions.visualWidth + 1,
          `Horizontal overflow on ${route} at ${viewport.name}: visualWidth=${dimensions.visualWidth}, innerWidth=${dimensions.innerWidth}, clientWidth=${dimensions.clientWidth}, scrollWidth=${dimensions.scrollWidth}`
        );
        assert.equal(dimensions.crossOriginIsolated, true, `Cross-origin isolation is not active on ${route} at ${viewport.name}`);
        assert.ok(dimensions.title.length > 0, `Missing title on ${route}`);
        assert.equal(dimensions.h1Count, 1, `Expected one h1 on ${route}`);
        assert.equal(dimensions.mainCount, 1, `Expected one main on ${route}`);

        if (route !== '/resume.html') {
          assert.equal(await page.locator('#theme-toggle').count(), 1, `Missing theme toggle on ${route}`);
        }

        if (viewport.mobile && route === '/') {
          const menu = page.locator('.menu-toggle');
          assert.equal(await menu.isVisible(), true, 'Mobile menu button should be visible at <=720px');
          await menu.click();
          assert.equal(await menu.getAttribute('aria-expanded'), 'true', 'Menu did not expand');
          assert.equal(await page.locator('#primary-nav').isVisible(), true, 'Mobile navigation is not visible after opening');
          await page.locator('#primary-nav a[href="evidence.html"]').click();
          await page.waitForURL('**/evidence.html');
          assert.equal(new URL(page.url()).pathname, '/evidence.html');
          await page.goBack();
          await page.waitForLoadState('networkidle');
          assert.equal(await menu.getAttribute('aria-expanded'), 'false', 'Menu did not close after navigation');
        }

        summary.push({
          viewport: viewport.name,
          width: dimensions.visualWidth,
          innerWidth: dimensions.innerWidth,
          clientWidth: dimensions.clientWidth,
          route,
          scrollWidth: dimensions.scrollWidth,
          title: dimensions.title
        });
      }

      if (viewport.name === 'mobile-390') {
        const theme = page.locator('#theme-toggle');
        await theme.click();
        assert.equal(await theme.getAttribute('aria-pressed'), 'true', 'Theme toggle did not switch to light');
        await page.goto(BASE + '/documents.html', { waitUntil: 'networkidle' });
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'light', 'Theme preference did not persist to another page');
        const metrics = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          visualWidth: window.visualViewport ? window.visualViewport.width : window.innerWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth
        }));
        assert.ok(metrics.scrollWidth <= metrics.visualWidth + 1, `Overflow on documents page after theme switch: ${JSON.stringify(metrics)}`);
      }

      assert.deepEqual(pageErrors, [], `Uncaught page errors at ${viewport.name}: ${pageErrors.join('; ')}`);
      assert.deepEqual(consoleErrors, [], `Console errors at ${viewport.name}: ${consoleErrors.join('; ')}`);
      await context.close();
    }

    // Confirm that the deployed security policy is also sent by the local build config.
    for (const route of ['/', '/evidence.html']) {
      const response = await (await browser.newPage()).goto(BASE + route);
      const headers = response.headers();
      assert.match(headers['content-security-policy'] || '', /default-src 'self'/);
      assert.equal(headers['x-content-type-options'], 'nosniff');
      assert.equal(headers['x-frame-options'], 'DENY');
      assert.equal(headers['referrer-policy'], 'strict-origin-when-cross-origin');
      assert.equal(headers['permissions-policy'], 'camera=\(\), microphone=\(\), geolocation=\(\)/');
      assert.equal(headers['strict-transport-security'], 'max-age=31536000');
      assert.equal(headers['access-control-allow-origin'], 'https://darshan13302-portfolio.vercel.app');
      assert.notEqual(headers['access-control-allow-origin'], '*');
      assert.equal(headers['cross-origin-opener-policy'], 'same-origin');
      assert.equal(headers['cross-origin-embedder-policy'], 'require-corp');
      assert.equal(headers['cross-origin-resource-policy'], 'same-origin');
    }

    console.log(JSON.stringify({
      status: 'passed',
      browser: 'Chromium via Playwright',
      viewports: VIEWPORTS,
      pagesAt390px: ROUTES,
      checks: [
        'HTTP 200 for tested pages',
        'One h1 and one main landmark per page',
        'No horizontal overflow at each tested viewport',
        'Mobile menu opens, navigates and closes',
        'Theme preference persists across pages',
        'No uncaught JavaScript or console errors',
        'Security response headers present on index and evidence'
      ],
      pageObservations: summary
    }, null, 2));
  } catch (error) {
    failures.push(error.stack || String(error));
    console.error(JSON.stringify({ status: 'failed', failures, observations: summary }, null, 2));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
