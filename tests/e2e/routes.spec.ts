import AxeBuilder from '@axe-core/playwright';
import { type RoleName, expect, noSidewaysScroll, open, openDirectly, test } from './support';

const routes: [path: string, heading: string | RegExp, role?: RoleName][] = [
  ['', /Umbilo’s shops/], ['shops', 'All shops'], ['shops?category=florists', 'Florists'], ['shop/bunny-bean', 'Bunny & Bean Takeaway'],
  ['cart', 'Your cart'], ['login', 'Sign in'], ['register', 'Create a customer account'], ['sell', /Sell on/], ['drive', /Deliver with/], ['about-demo', /What’s real/],
  ['orders', 'Your orders', 'Customer'], ['orders/order-1001', /Delivered/, 'Customer'], ['orders/order-1013', /Waiting for the shop/, 'Customer'],
  ['merchant', 'Overview', 'Merchant'], ['merchant/orders', 'Orders', 'Merchant'], ['merchant/products', 'Products', 'Merchant'], ['merchant/sales', 'Sales', 'Merchant'], ['merchant/settings', 'Shop settings', 'Merchant'],
  ['driver', 'Deliveries', 'Driver'], ['driver/history', /Earnings/, 'Driver'], ['driver/profile', 'Your profile', 'Driver'],
  ['admin', 'Marketplace overview', 'Administrator'], ['admin/orders', 'Orders', 'Administrator'], ['admin/businesses', 'Businesses', 'Administrator'], ['admin/drivers', 'Drivers', 'Administrator'],
  ['admin/customers', 'Customers', 'Administrator'], ['admin/finance', 'Finance', 'Administrator'], ['admin/settings', 'Pricing and categories', 'Administrator'],
];

for (const [path, heading, role] of routes) {
  test(`/${path} loads directly, fits the screen and passes accessibility checks`, async ({ page }) => {
    await openDirectly(page, path, role);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await noSidewaysScroll(page);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([]);
  });
}

test('unknown addresses show a helpful page in every area', async ({ page }) => {
  await open(page, 'nope');
  await expect(page.getByText('There’s nothing at this address')).toBeVisible();
  await open(page, 'shop/seaview-braai');
  await expect(page.getByText('This shop isn’t available')).toBeVisible();
  await open(page, 'orders/order-1002', 'Customer');
  await expect(page.getByText('We can’t find that order')).toBeVisible();
  await open(page, 'merchant/nope', 'Merchant');
  await expect(page.getByText('There’s nothing at this address')).toBeVisible();
});

test('each portal turns away visitors and other roles', async ({ page }) => {
  for (const path of ['merchant', 'driver/history', 'admin/finance', 'orders', 'checkout']) {
    await open(page, path);
    await expect(page).toHaveURL(/\/login$/);
  }
  for (const [role, path] of [['Customer', 'admin'], ['Merchant', 'driver'], ['Driver', 'merchant/products'], ['Administrator', 'orders'], ['Merchant', 'admin/settings']] as const) {
    await open(page, path, role);
    await expect(page.getByText(/This area is for/)).toBeVisible();
  }
});

test('the current portal tab is on screen', async ({ page }) => {
  await openDirectly(page, 'admin/settings', 'Administrator');
  await expect(page.getByRole('link', { name: 'Settings' })).toBeInViewport({ ratio: 0.9 });
});
