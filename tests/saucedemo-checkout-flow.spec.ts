import { test, expect } from '@playwright/test';

test('User can complete a full checkout flow @smoke', async ({ page }) => {
  // Test data: keep these in one place so intent is clear and edits are safe.
  const user = { username: 'standard_user', password: 'secret_sauce' };
  const checkout = { firstName: 'Ryan', lastName: 'Goede', postalCode: '55330' };

  await page.goto('https://www.saucedemo.com/');

  // "Done" for landing page: login form is present and actionable.
  await expect(page.getByRole('button', { name: /login/i })).toBeVisible();

  // Login
  // Why placeholder locators here: SauceDemo has stable placeholders and no labels on these inputs.
  await page.getByPlaceholder('Username').fill(user.username);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: /login/i }).click();

  // "Done" for login: inventory page is loaded.
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="inventory-container"]')).toBeVisible();

  // Add product to cart
  // Why data-test: it's the most stable locator on SauceDemo for inventory actions.
  const addBackpackButton = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
  await expect(addBackpackButton).toBeVisible();
  await addBackpackButton.click();

  // "Done" for add-to-cart: button flips to "Remove" for the same item.
  await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();

  // Go to cart
  // Prefer role-based link selector over CSS class if possible.
  const cartLink = page.locator('[data-test="shopping-cart-link"]');
  await expect(cartLink).toBeVisible();
  await cartLink.click();

  await expect(page).toHaveURL(/cart\.html/);
  // "Done" for cart page: checkout CTA is present.
  await expect(page.getByRole('button', { name: /checkout/i })).toBeVisible();

  // Begin checkout
  await page.getByRole('button', { name: /checkout/i }).click();

  await expect(page).toHaveURL(/checkout-step-one\.html/);
  // "Done" for checkout step one: continue button is visible (form is ready).
  await expect(page.getByRole('button', { name: /continue/i })).toBeVisible();

  // Enter checkout details
  // Why placeholder locators: these inputs are consistently identified by placeholder on SauceDemo.
  await page.getByPlaceholder('First Name').fill(checkout.firstName);
  await page.getByPlaceholder('Last Name').fill(checkout.lastName);
  await page.getByPlaceholder('Zip/Postal Code').fill(checkout.postalCode);
  await page.getByRole('button', { name: /continue/i }).click();

  // Overview page
  await expect(page).toHaveURL(/checkout-step-two\.html/);
  // "Done" for overview: Finish button is visible and enabled.
  const finishButton = page.getByRole('button', { name: /finish/i });
  await expect(finishButton).toBeVisible();
  await expect(finishButton).toBeEnabled();

  // Finish order
  await finishButton.click();

  // Assert success
  await expect(page).toHaveURL(/checkout-complete\.html/);
  await expect(page.getByRole('heading', { name: /thank you for your order/i })).toBeVisible();

  // Small extra confidence check: completion container exists.
  await expect(page.locator('[data-test="checkout-complete-container"]')).toBeVisible();
});