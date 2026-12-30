import { type Page, test as base, expect } from '@playwright/test';

export { expect };
export type RoleName = 'Customer' | 'Merchant' | 'Driver' | 'Administrator';

/** Any console error or uncaught exception fails the test. The 404 status on deep links is how GitHub Pages works. */
export const test = base.extend<{ cleanConsole: void }>({
  cleanConsole: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !(m.text().includes('404') && !m.location().url.includes('/assets/'))) problems.push(m.text());
    });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

export async function viewAs(page: Page, role: RoleName | 'Visitor') {
  await page.getByLabel('View as').selectOption({ label: role });
}

export async function open(page: Page, path = '', role?: RoleName) {
  await page.goto(role ? '' : path);
  if (!role) return;
  await viewAs(page, role);
  if (path) await page.goto(path);
}

export const noSidewaysScroll = (page: Page) =>
  expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

const userIds: Record<RoleName, string> = { Customer: 'customer', Merchant: 'owner-bunny-bean', Driver: 'user-sipho', Administrator: 'admin' };

/** Opens an address as if it were refreshed or shared, with the role already signed in. */
export async function openDirectly(page: Page, path: string, role?: RoleName) {
  if (role) await page.addInitScript((id) => sessionStorage.setItem('marketplace:v1:session', id), userIds[role]);
  await page.goto(path);
}
