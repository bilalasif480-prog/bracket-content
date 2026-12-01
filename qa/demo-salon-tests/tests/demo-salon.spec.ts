import { test, expect } from './live';
import type { Page, TestInfo } from '@playwright/test';

// Saves a screenshot with a plain-English caption (shown in the report).
async function snap(page: Page, testInfo: TestInfo, caption: string) {
  await testInfo.attach(caption, { body: await page.screenshot(), contentType: 'image/png' });
}

const pages = [
  { path: '/index.html', heading: 'Hair and beauty, done properly' },
  { path: '/services.html', heading: 'Services and prices' },
  { path: '/book.html', heading: 'Book an appointment' },
  { path: '/contact.html', heading: 'Contact us' },
];

test('TC-01 Home page opens', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Demo Salon' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hair and beauty, done properly');
  await expect(page.getByTestId('demo-label')).toContainText('not a real business');
  await snap(page, testInfo, 'Home page');
});

test('TC-02 Menu links open the right pages', async ({ page }, testInfo) => {
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Main' });
  for (const [name, p] of [['Services', 1], ['Book', 2], ['Contact', 3], ['Home', 0]] as const) {
    await menu.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages[p].heading);
    await snap(page, testInfo, `${name} page from the menu`);
  }
});

test('TC-03 Services page shows prices', async ({ page }, testInfo) => {
  await page.goto('/services.html');
  const rows = page.getByRole('table', { name: 'Services' }).locator('tbody tr');
  await expect(rows).toHaveCount(5);
  for (const row of await rows.all()) await expect(row.locator('td').nth(1)).toHaveText(/^£\d+/);
  await snap(page, testInfo, 'Services and prices');
});

test('TC-04 Book now button opens the booking page', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Book now' }).click();
  await expect(page).toHaveURL(/book\.html/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Book an appointment');
  await snap(page, testInfo, 'Booking page');
});

test('TC-05 Empty booking form shows errors', async ({ page }, testInfo) => {
  await page.goto('/book.html');
  await page.getByRole('button', { name: 'Request booking' }).click();
  await expect(page.locator('#name-err')).toHaveText('Please enter your name.');
  await expect(page.locator('#email-err')).toHaveText('Please enter a valid email address.');
  await expect(page.locator('#service-err')).toHaveText('Please choose a service.');
  await expect(page.locator('#date-err')).toHaveText('Please choose a date.');
  await expect(page.locator('#confirm')).toBeHidden();
  await snap(page, testInfo, 'Errors on the empty form');
});

test('TC-06 Booking form rejects a wrong email', async ({ page }, testInfo) => {
  await page.goto('/book.html');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('Service').selectOption('Blow dry');
  await page.getByLabel('Date').fill('2027-01-15');
  await page.getByRole('button', { name: 'Request booking' }).click();
  await expect(page.locator('#email-err')).toHaveText('Please enter a valid email address.');
  await expect(page.locator('#confirm')).toBeHidden();
  await snap(page, testInfo, 'Wrong email is caught');
});

test('TC-07 Booking form confirms a booking', async ({ page }, testInfo) => {
  // Safety net: no request may leave the page. The demo form sends nothing anyway.
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
  await page.goto('/book.html');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Service').selectOption('Full colour');
  await page.getByLabel('Date').fill('2027-01-15');
  await snap(page, testInfo, 'Booking form filled in');
  await page.getByRole('button', { name: 'Request booking' }).click();
  await expect(page.locator('#confirm')).toContainText('Thanks, Test Person');
  await expect(page.locator('#confirm')).toContainText('Full colour');
  expect(sent).toEqual([]);
  await snap(page, testInfo, 'Thank-you message');
});

test('TC-08 Contact page shows phone, email and hours', async ({ page }, testInfo) => {
  await page.goto('/contact.html');
  await expect(page.locator('a[href^="tel:"]')).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
  await expect(page.locator('#hours li')).toHaveCount(3);
  await snap(page, testInfo, 'Contact details');
});

test('TC-09 Pages have titles and no broken images', async ({ page }, testInfo) => {
  for (const p of pages) {
    await page.goto(p.path);
    await expect(page).toHaveTitle(/\S/);
    const broken = await page.locator('img').evaluateAll((imgs) =>
      imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).map((i) => (i as HTMLImageElement).src));
    expect(broken, `Broken images on ${p.path}`).toEqual([]);
  }
  await snap(page, testInfo, 'Last page checked');
});

test('TC-10 Pages fit the screen', async ({ page }, testInfo) => {
  for (const p of pages) {
    await page.goto(p.path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${p.path} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await snap(page, testInfo, 'Last page checked');
});
