const { test, expect } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:5500';
const pages = [
  'admin-academics.html',
  'admin-approvals.html',
  'admin-bookings.html',
  'admin-campus.html',
  'admin-halls.html',
  'admin-settings.html',
  'admin-users.html',
  'admin.html',
  'booking-confirmation.html',
  'course-rep-request.html',
  'forgot-password.html',
  'halls.html',
  'index.html',
  'lecturer-halls.html',
  'lecturer-signup.html',
  'lecturer.html',
  'map.html',
  'my-bookings.html',
  'new-booking.html',
  'platform-admins.html',
  'platform-applications.html',
  'platform-schools.html',
  'platform.html',
  'profile.html',
  'school-apply.html',
  'select-school.html',
  'sign-up.html',
  'signin.html',
  'timetable.html',
];

test.describe('HTML pages and shared assets', () => {
  for (const pathname of pages) {
    test(`${pathname} loads without broken shared assets or JavaScript errors`, async ({ page }) => {
      const pageErrors = [];
      const brokenLocalResources = [];

      page.on('pageerror', error => pageErrors.push(error.message));
      page.on('response', response => {
        const url = new URL(response.url());
        if (url.origin === baseURL && response.status() >= 400 && !url.pathname.startsWith('/api/')) {
          brokenLocalResources.push(`${response.status()} ${url.pathname}`);
        }
      });

      const response = await page.goto(`${baseURL}/${pathname}`);

      expect(response.status(), `${pathname} should load successfully`).toBe(200);
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('body')).toBeVisible();
      await expect(page.locator('link[rel="stylesheet"][href="styles.css"]')).toHaveCount(1);
      await expect(page.locator('script[src^="app.js"]')).toHaveCount(1);
      await expect(page.locator('img[src="logoo.png"]').first()).toBeVisible();

      const logoLoaded = await page.locator('img[src="logoo.png"]').first()
        .evaluate(image => image.complete && image.naturalWidth > 0);
      expect(logoLoaded, 'the shared logo should load').toBe(true);
      expect(pageErrors, 'the page should not throw browser JavaScript errors').toEqual([]);
      expect(brokenLocalResources, 'local assets should not return errors').toEqual([]);

      const hrefs = await page.locator('a[href]').evaluateAll(anchors =>
        anchors.map(anchor => anchor.href).filter(href => {
          const url = new URL(href);
          return url.origin === location.origin && url.pathname !== location.pathname;
        })
      );
      const brokenLinks = [];
      for (const href of hrefs) {
        const linkResponse = await page.request.get(href);
        if (!linkResponse.ok()) brokenLinks.push(`${linkResponse.status()} ${href}`);
      }
      expect(brokenLinks, 'internal links should point to existing pages').toEqual([]);
    });
  }
});

test.describe('mobile layout', () => {
  for (const pathname of ['index.html', 'map.html', 'signin.html', 'admin-halls.html', 'profile.html']) {
    test(`${pathname} fits a mobile viewport`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(`${baseURL}/${pathname}`);

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, 'page should not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport);
    });
  }
});
