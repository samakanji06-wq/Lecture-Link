
const { test, expect } = require('@playwright/test');

// Test 1: Check if Lecture Link opens
test('Lecture Link homepage loads', async ({ page }) => {
  await page.goto('http://127.0.0.1:5500');

  await expect(page).toHaveTitle(/Lecture\s*Link/i);
});

// Test 2: Check if the homepage has content
test('Homepage displays content', async ({ page }) => {
  await page.goto('http://127.0.0.1:5500');

  await expect(page.locator('body')).not.toBeEmpty();
});

// Test 3: Check if navigation is visible
test('Navigation is visible', async ({ page }) => {
  await page.goto('http://127.0.0.1:5500');

  await expect(page.locator('.side-nav')).toBeVisible();
});

// Test 4: Check if buttons are visible
test('Homepage buttons are visible', async ({ page }) => {
  await page.goto('http://127.0.0.1:5500');

  await expect(page.locator('button').first()).toBeVisible();
});
