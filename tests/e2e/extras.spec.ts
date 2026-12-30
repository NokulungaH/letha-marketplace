import { expect, noSidewaysScroll, open, openDirectly, test } from './support';

test('main screens fit a tablet', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Uses its own screen size');
  await open(page);
  for (const [role, paths] of [['Customer', ['', 'shops', 'shop/bunny-bean', 'cart', 'orders/order-1013']], ['Merchant', ['merchant', 'merchant/products', 'merchant/settings']], ['Administrator', ['admin', 'admin/finance', 'admin/settings', 'admin/orders']]] as const) {
    const tablet = await page.context().newPage();
    await tablet.setViewportSize({ width: 768, height: 1024 });
    for (const path of paths) {
      await openDirectly(tablet, path, role);
      await expect(tablet.getByRole('heading', { level: 1 })).toBeVisible();
      await noSidewaysScroll(tablet);
    }
    await tablet.close();
  }
});

test('a merchant photo is saved and shown to customers, and other files are refused', async ({ page }) => {
  await open(page, 'merchant/products', 'Merchant');
  const photo = await page.screenshot({ type: 'png' });
  await page.getByRole('button', { name: 'Edit Mango lassi' }).click();
  const input = page.getByLabel(/Your own photo/);
  await input.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  // The message must sit above the open dialog, not behind it.
  await expect(page.getByText('Choose a JPG, PNG or WebP photo.')).toBeInViewport();
  expect(await page.locator('[popover]').evaluate((e) => e.matches(':popover-open'))).toBe(true);
  await input.setInputFiles({ name: 'lassi.png', mimeType: 'image/png', buffer: photo });
  await expect(page.getByRole('dialog').getByRole('img', { name: 'Product picture' })).toBeVisible();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.goto('shop/bunny-bean');
  await expect(page.getByRole('img', { name: 'Mango lassi' })).toHaveAttribute('src', /^data:image\/jpeg/);
});

test('the arrows reach every shop on the street and stop at each end', async ({ page }) => {
  await open(page);
  const next = page.getByRole('button', { name: 'More shops' });
  const back = page.getByRole('button', { name: 'Previous shops' });
  const shops = page.getByRole('list', { name: 'Shops on the street' }).getByRole('link');
  await expect(shops).toHaveCount(12);
  await expect(back).toBeDisabled();
  await expect(shops.last()).not.toBeInViewport();
  await expect(async () => {
    if (await next.isEnabled()) await next.click();
    await expect(next).toBeDisabled({ timeout: 700 });
  }).toPass();
  await expect(shops.last()).toBeInViewport({ ratio: 0.9 });
  await back.click();
  await expect(next).toBeEnabled();
});
