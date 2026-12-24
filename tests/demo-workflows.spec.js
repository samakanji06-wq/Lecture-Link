const { test, expect } = require('@playwright/test');

test('browser demo saves campus and hall data and displays a map marker', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Run the map integration flow once in Chromium.');

  await page.goto('http://127.0.0.1:5500/admin-campus.html');
  await Promise.all([
    page.waitForNavigation(),
    page.getByLabel('Preview role').selectOption('school_admin'),
  ]);
  await expect(page).toHaveURL(/admin-campus\.html/);

  const campusForm = page.locator('.booking-form').nth(0);
  await campusForm.locator('[name="campus-name"]').fill('Test Campus');
  await campusForm.locator('[name="campus-lat"]').fill('6.5244');
  await campusForm.locator('[name="campus-lng"]').fill('3.3792');
  await campusForm.locator('button[type="submit"]').click();
  await expect(page.locator('#campus-list')).toContainText('Test Campus');

  const buildingForm = page.locator('.booking-form').nth(1);
  await buildingForm.locator('[name="building-name"]').fill('Science Block');
  await buildingForm.locator('[name="building-campus"]').selectOption({ index: 1 });
  await buildingForm.locator('[name="building-lat"]').fill('6.5248');
  await buildingForm.locator('[name="building-lng"]').fill('3.3796');
  await buildingForm.locator('button[type="submit"]').click();
  await expect(page.locator('#building-list')).toContainText('Science Block');

  await page.goto('http://127.0.0.1:5500/admin-halls.html');
  const hallForm = page.locator('.booking-form').first();
  await hallForm.locator('[name="hall-name"]').fill('Lecture Theatre A');
  await hallForm.locator('[name="hall-campus"]').selectOption({ index: 1 });
  await hallForm.locator('[name="hall-building"]').selectOption({ index: 1 });
  await hallForm.locator('[name="hall-capacity"]').fill('120');
  await hallForm.locator('[name="hall-lat"]').fill('6.5250');
  await hallForm.locator('[name="hall-lng"]').fill('3.3800');
  await hallForm.locator('button[type="submit"]').click();
  await expect(page.locator('#admin-hall-list')).toContainText('Lecture Theatre A');

  await page.goto('http://127.0.0.1:5500/map.html');
  await page.waitForFunction(() => !!window.campusMap, { timeout: 15000 });
  await expect(page.locator('#hall-index')).toContainText('Lecture Theatre A');
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(2);

  await Promise.all([
    page.waitForNavigation(),
    page.getByLabel('Preview role').selectOption('lecturer'),
  ]);
  await page.goto('http://127.0.0.1:5500/new-booking.html');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const bookingDate = tomorrow.toISOString().slice(0, 10);
  const bookingForm = page.locator('.booking-form').first();
  await bookingForm.locator('[name="hall"]').selectOption({ index: 1 });
  await bookingForm.locator('[name="department"]').selectOption({ label: 'Computer Science' });
  await bookingForm.locator('[name="level"]').selectOption({ label: '200 Level' });
  await bookingForm.locator('[name="course_code[]"]').fill('CSC 201');
  await bookingForm.locator('[name="course_name[]"]').fill('Data Structures');
  await bookingForm.locator('[name="date"]').fill(bookingDate);
  await bookingForm.locator('[name="start"]').fill('09:00');
  await bookingForm.locator('[name="end"]').fill('11:00');
  await bookingForm.locator('[name="purpose"]').selectOption('event');
  await bookingForm.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/booking-confirmation\.html\?id=/);
  await expect(page.locator('#confirm-status')).toContainText('pending');
  await expect(page.locator('#confirm-hall')).toHaveText('Lecture Theatre A');

  await Promise.all([
    page.waitForNavigation(),
    page.getByLabel('Preview role').selectOption('school_admin'),
  ]);
  await page.goto('http://127.0.0.1:5500/admin-approvals.html');
  await expect(page.locator('#pending-bookings')).toContainText('Lecture Theatre A');
  await page.locator('#pending-bookings').getByRole('button', { name: 'Approve' }).click();
  await page.locator('.tabs label[for="t2"]').click();
  await expect(page.locator('#approval-history')).toContainText('confirmed');

  await page.goto('http://127.0.0.1:5500/timetable.html');
  await expect(page.locator('#timetable')).toContainText('CSC 201 · Data Structures');
  await expect(page.locator('#timetable a[href*="map.html?hall="]')).toHaveCount(1);

  await Promise.all([
    page.waitForNavigation(),
    page.getByLabel('Preview role').selectOption('lecturer'),
  ]);
  await page.goto('http://127.0.0.1:5500/new-booking.html');
  const overlappingForm = page.locator('.booking-form').first();
  await overlappingForm.locator('[name="hall"]').selectOption({ index: 1 });
  await overlappingForm.locator('[name="department"]').selectOption({ label: 'Computer Science' });
  await overlappingForm.locator('[name="level"]').selectOption({ label: '200 Level' });
  await overlappingForm.locator('[name="course_code[]"]').fill('CSC 202');
  await overlappingForm.locator('[name="course_name[]"]').fill('Algorithms');
  await overlappingForm.locator('[name="date"]').fill(bookingDate);
  await overlappingForm.locator('[name="start"]').fill('10:00');
  await overlappingForm.locator('[name="end"]').fill('12:00');
  await overlappingForm.locator('button[type="submit"]').click();
  await expect(page.locator('#booking-error')).toContainText('already has a booking');
});
