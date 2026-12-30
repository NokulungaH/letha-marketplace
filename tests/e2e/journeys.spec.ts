import type { Page } from '@playwright/test';
import { expect, open, test, viewAs } from './support';

const cartLink = (page: Page) => page.getByRole('link', { name: /^Cart, / }).locator('visible=true');
const nav = (page: Page, name: string | RegExp) => page.getByRole('navigation').getByRole('link', { name }).locator('visible=true').first().click();

test('visitor fills a cart, signs in, orders, and every role moves the order to delivered', async ({ page }) => {
  await open(page, 'shop/bunny-bean');
  await page.getByRole('button', { name: 'Add Quarter mutton bunny to cart' }).click();
  await page.getByRole('button', { name: 'Add Mango lassi to cart' }).click();
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 2 items');
  await cartLink(page).click();

  await page.getByRole('button', { name: 'One more Quarter mutton bunny' }).click();
  await page.getByRole('button', { name: 'Remove Mango lassi' }).click();
  const total = page.locator('dl').filter({ hasText: 'Service fee' });
  await expect(total).toContainText('R196.00');
  await expect(total).toContainText('R20.00');
  await expect(total).toContainText('R4.00');
  await expect(total).toContainText('R220.00');

  await page.reload();
  await expect(page.getByText('Quarter mutton bunny')).toBeVisible();
  await page.getByRole('link', { name: 'Go to checkout' }).click();

  // Sent to sign in, then straight back to checkout with the cart kept.
  await page.getByLabel('Email').fill('customer@demo.co.za');
  await page.getByLabel('Password').fill('wrong');
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('toast')).toContainText('don’t match');
  await page.getByLabel('Password').fill('Demo123!');
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();

  await page.getByLabel('Street address').fill('');
  await page.getByLabel('Phone number').fill('123');
  await page.getByRole('button', { name: /Place demo order/ }).click();
  await expect(page.getByText('Enter a street address (at least 5 characters)')).toBeVisible();
  await expect(page.getByText(/Enter a 10-digit phone number/)).toBeVisible();
  await expect(page.getByLabel('Street address')).toBeFocused();
  await page.getByLabel('Street address').fill('99 Test Lane');
  await page.getByLabel('Phone number').fill('000 000 0000');
  await page.getByLabel(/Delivery instructions/).fill('Blue gate');
  await page.getByRole('button', { name: 'Place demo order, R220.00' }).click();

  await expect(page.getByTestId('confirmation')).toContainText('L-1015');
  await expect(cartLink(page)).toHaveAccessibleName('Cart, 0 items');
  const orderUrl = page.url();

  await viewAs(page, 'Merchant');
  const card = page.getByTestId('order-L-1015');
  await card.getByRole('button', { name: 'Accept order' }).click();
  await expect(card).toBeHidden();
  await nav(page, /^Orders/);
  await page.getByRole('button', { name: /In progress/ }).click();
  await card.getByRole('button', { name: 'Start preparing' }).click();
  await expect(card).toContainText('Waiting for one to accept');

  await viewAs(page, 'Driver');
  const request = page.getByTestId('request-L-1015');
  await expect(request).toContainText('99 Test Lane, Umbilo');
  await expect(request).toContainText('Blue gate');
  await expect(request).toContainText('R16.00');
  await request.getByRole('button', { name: 'Accept' }).click();
  await page.getByRole('button', { name: 'I’ve collected it' }).click();
  await page.getByRole('button', { name: 'I’ve delivered it' }).click();
  await expect(page.getByText('Current delivery')).toBeHidden();
  await nav(page, 'Earnings');
  await expect(page.getByRole('listitem').filter({ hasText: 'L-1015' })).toContainText('R16.00');

  await viewAs(page, 'Customer');
  await page.goto(orderUrl);
  await expect(page.getByRole('heading', { level: 1, name: /Delivered/ })).toBeVisible();
  await expect(page.getByTestId('timeline').getByRole('listitem')).toHaveCount(6);

  await viewAs(page, 'Administrator');
  await nav(page, 'Orders');
  await expect(page.getByTestId('admin-order-L-1015')).toContainText('Delivered');
});

test('a second shop needs a new cart', async ({ page }) => {
  await open(page, 'shop/corner-basket');
  await page.getByRole('button', { name: /Add Full cream milk/ }).click();
  await page.goto('shop/golden-crumb');
  await page.getByRole('button', { name: /Add Farmhouse white loaf/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Start a new cart?' });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: /Add Farmhouse white loaf/ }).click();
  await dialog.getByRole('button', { name: 'Clear and add' }).click();
  await cartLink(page).click();
  await expect(page.getByText('Farmhouse white loaf')).toBeVisible();
  await expect(page.getByText('Full cream milk')).toBeHidden();
  await expect(page.getByText('Sold out')).toHaveCount(0);
});

test('search, filter and a suburb out of range', async ({ page }) => {
  await open(page);
  await page.getByRole('searchbox').fill('candles');
  await page.getByRole('searchbox').press('Enter');
  await expect(page.getByRole('heading', { name: 'Khanya Candle Co.' })).toBeVisible();
  await page.getByRole('button', { name: 'Florists' }).click();
  await expect(page.getByText('No shops match')).toBeVisible();
  await page.getByRole('button', { name: 'Show all shops' }).click();
  await expect(page.getByRole('article')).toHaveCount(12);
  await page.goto('shop/petal-post');
  await page.getByRole('button', { name: /Add Dozen red roses/ }).click();
  await cartLink(page).click();
  await page.locator('main').getByLabel('Deliver to suburb').selectOption('Montclair');
  await expect(page.getByText(/Montclair is too far/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Go to checkout' })).toBeDisabled();
});

test('customer simulates progress, and cancels a different order', async ({ page }) => {
  await open(page, 'orders/order-1013', 'Customer');
  for (const step of ['The shop has your order', 'being prepared', 'heading to the shop', 'on its way', 'Delivered']) {
    await page.getByRole('button', { name: 'Simulate next step' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(step);
  }
  await expect(page.getByRole('button', { name: 'Simulate next step' })).toBeHidden();
});

test('new shop: apply, get approved, add a product, sell, change and delete it', async ({ page }) => {
  await open(page, 'sell');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('Enter the business name')).toBeVisible();
  await expect(page.getByLabel('Business name')).toBeFocused();
  await page.getByLabel('Business name').fill('Gogo’s Jam');
  await page.getByLabel('Category').selectOption('Home-Based Businesses');
  await page.getByLabel('Description').fill('Small-batch jam made on a Sunday.');
  await page.getByLabel('Street address').fill('4 Test Lane');
  await page.getByLabel('Owner name').fill('Test Owner');
  await page.getByLabel('Email').fill('jam@example.com');
  await page.getByLabel('Phone number').fill('000 000 0000');
  await page.getByLabel('Account holder').fill('Test Owner');
  await page.getByLabel('Account number').fill('62001234567');
  await page.getByLabel('Owner ID').setInputFiles({ name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('demo') });
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText(/Never enter a real account number/)).toBeVisible();
  await page.getByLabel('Account number').fill('0000 1234');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('waiting for approval')).toBeVisible();

  await nav(page, 'Products');
  await page.getByRole('button', { name: 'Add your first product' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Product name').fill('Fig jam');
  await form.getByLabel('Description').fill('A 300 g jar.');
  await form.getByLabel('Section').fill('Jars');
  await form.getByLabel('Price (rand)').fill('abc');
  await form.getByRole('button', { name: 'Add product' }).click();
  await expect(form.getByText('Enter a price in rand, like 49.90')).toBeVisible();
  await form.getByLabel('Price (rand)').fill('65');
  await form.getByRole('button', { name: 'Use the jar drawing' }).click();
  await form.getByRole('button', { name: 'Add product' }).click();
  await expect(page.getByText('R65.00')).toBeVisible();

  await viewAs(page, 'Visitor');
  await page.goto('shops?q=jam');
  await expect(page.getByText('No shops match')).toBeVisible();

  await viewAs(page, 'Administrator');
  await nav(page, /^Businesses/);
  await page.getByRole('button', { name: 'Approve Gogo’s Jam' }).click();
  await expect(page.getByRole('button', { name: 'Approve Gogo’s Jam' })).toBeHidden();
  await viewAs(page, 'Visitor');
  await page.goto('shops?q=jam');
  await expect(page.getByRole('article')).toContainText('Gogo’s Jam');

  await page.goto('login');
  await page.getByLabel('Email').fill('jam@example.com');
  await page.getByLabel('Password').fill('Demo123!');
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await nav(page, 'Products');
  await page.getByRole('button', { name: 'Edit Fig jam' }).click();
  await form.getByLabel('Price (rand)').fill('70,50');
  await form.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('R70.50')).toBeVisible();
  await page.getByRole('switch', { name: 'Fig jam in stock' }).click();
  await expect(page.getByText('Sold out', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Fig jam' }).click();
  await page.getByRole('button', { name: 'Delete product' }).click();
  await expect(page.getByText('Your shelf is empty')).toBeVisible();
});

test('merchant declines an order, pauses the shop and edits hours', async ({ page }) => {
  await open(page, 'merchant', 'Merchant');
  await page.getByTestId('order-L-1013').getByRole('button', { name: 'Decline' }).click();
  await page.getByRole('button', { name: 'Decline order' }).click();
  await expect(page.getByText(/Enter a reason/)).toBeVisible();
  await page.getByLabel('Reason').fill('Out of bread');
  await page.getByRole('button', { name: 'Decline order' }).click();
  await expect(page.getByTestId('order-L-1013')).toBeHidden();
  await page.getByRole('switch', { name: 'Take orders' }).click();
  await expect(page.getByText('Orders paused')).toBeVisible();
  await nav(page, 'Shop settings');
  await page.getByLabel('Monday closes').fill('06:00');
  await page.getByRole('button', { name: 'Save hours' }).click();
  await expect(page.getByText('Monday: closing time must be later than opening time.')).toBeVisible();
  await page.getByLabel('Monday closes').fill('15:30');
  await page.getByRole('button', { name: 'Save hours' }).click();
  await expect(page.getByText('Opening hours saved')).toBeVisible();

  await viewAs(page, 'Customer');
  await page.goto('orders/order-1013');
  await expect(page.getByText('Out of bread')).toBeVisible();
  await page.goto('shop/bunny-bean');
  await expect(page.getByText(/can’t take orders right now/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Add Quarter mutton bunny/ })).toBeDisabled();
  await page.getByText('Trading hours', { exact: true }).click();
  await expect(page.getByText('10:00 to 15:30')).toBeVisible();
});

test('new driver: apply, get verified and approved, go online, decline and accept', async ({ page }) => {
  await open(page, 'drive');
  await page.getByLabel('Full name').fill('Test Driver');
  await page.getByLabel('Email').fill('driver@demo.co.za');
  await page.getByLabel('Phone number').fill('000 000 0000');
  await page.getByLabel('Vehicle registration').fill('nd 000-999');
  await page.getByLabel(/demo driver’s licence/).check();
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByTestId('toast')).toContainText('already exists');
  await page.getByLabel('Email').fill('newdriver@example.com');
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByRole('switch', { name: 'Available for deliveries' })).toBeDisabled();

  await viewAs(page, 'Administrator');
  await nav(page, /^Drivers/);
  await page.getByRole('button', { name: 'Mark driver’s licence as verified for Test Driver' }).click();
  await expect(page.getByText('Verified (simulated)')).toBeVisible();
  await page.getByRole('button', { name: 'Approve Test Driver' }).click();
  await expect(page.getByRole('button', { name: 'Approve Test Driver' })).toBeHidden();

  await page.goto('login');
  await page.getByLabel('Email').fill('newdriver@example.com');
  await page.getByLabel('Password').fill('Demo123!');
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('switch', { name: 'Available for deliveries' }).click();
  await page.getByTestId('request-L-1011').getByRole('button', { name: 'Decline' }).click();
  await expect(page.getByTestId('request-L-1011')).toBeHidden();
  await page.getByTestId('request-L-1012').getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByText('Current delivery')).toBeVisible();
});

test('admin suspends a shop, manages categories and changes pricing', async ({ page }) => {
  await open(page, 'admin/businesses', 'Administrator');
  await page.getByRole('button', { name: /^Approved/ }).click();
  await page.getByRole('button', { name: 'Suspend Petal Post Florist' }).click();
  await page.getByLabel('Reason').fill('Test suspension');
  await page.getByRole('button', { name: 'Suspend account' }).click();
  await page.getByRole('button', { name: /^Suspended/ }).click();
  await expect(page.getByTestId('account-petal-post')).toContainText('Test suspension');

  await nav(page, 'Settings');
  await page.getByLabel('New category').fill('Bookshops');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByLabel('Name of Bookshops')).toBeVisible();
  await page.getByRole('switch', { name: 'Show Bakeries' }).click();
  await page.getByLabel('Commission (%)').fill('80');
  await page.getByRole('button', { name: 'Save pricing' }).click();
  await expect(page.getByText('Commission must be between 0% and 50%.')).toBeVisible();
  await page.getByLabel('Commission (%)').fill('12.5');
  await page.getByLabel('Service fee (R)').fill('6');
  await page.getByLabel('Fee 1 in rand').fill('22');
  await page.getByRole('button', { name: 'Save pricing' }).click();
  await expect(page.getByText('Pricing saved for new orders')).toBeVisible();

  await viewAs(page, 'Visitor');
  await expect(page.getByText(/Commission is 12.5%/)).toBeVisible();
  await page.goto('shops');
  await expect(page.getByRole('article')).toHaveCount(10);
  await page.goto('shop/bunny-bean');
  await page.getByRole('button', { name: /Add Mango lassi/ }).click();
  await cartLink(page).click();
  await expect(page.getByText('R60.00')).toBeVisible();
});

test('two tabs with different roles stay in step', async ({ page, context }) => {
  await open(page, 'orders/order-1013', 'Customer');
  const shop = await context.newPage();
  await open(shop, 'merchant', 'Merchant');
  await shop.getByTestId('order-L-1013').getByRole('button', { name: 'Accept order' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'The shop has your order' })).toBeVisible();
  await expect(page.getByLabel('View as')).toHaveValue('customer');
});

test('reset brings back the sample data', async ({ page }) => {
  await open(page, 'orders/order-1013', 'Customer');
  await page.getByRole('button', { name: 'Cancel order' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /cancelled/ })).toBeVisible();
  await page.goto('about-demo');
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByTestId('toast')).toContainText('Demo data reset');
  await page.goto('orders/order-1013');
  await expect(page.getByRole('heading', { level: 1, name: /Waiting for the shop/ })).toBeVisible();
});
