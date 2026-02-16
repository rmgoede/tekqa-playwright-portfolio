import { test, expect } from '@playwright/test';

test('User can sort product by price low to high', async ({ page }) => {
    //Arrange
    await page.goto('https://www.saucedemo.com/');

    //Login
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button',{name: /login/i}).click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('[data-test="inventory-container"]')).toBeVisible();

    
    // Capture BEFORE sort
    const beforeTexts = await page.locator('[data-test="inventory-item-price"]').allTextContents();
    const beforePrices = beforeTexts.map(t => Number(t.replace('$', '').trim()));

    // Sort Products
    // Sort products by price low → high
    await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
    // "Done" signal: dropdown value changed
    await expect(page.locator('[data-test="product-sort-container"]')).toHaveValue('lohi');

    // Capture AFTER sort
    const priceTexts = await page.locator('[data-test="inventory-item-price"]').allTextContents();
    const prices = priceTexts.map(t => Number(t.replace('$', '').trim()));

// Assert order changed + sorted
    expect(prices).not.toEqual(beforePrices);
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
    expect(prices[0]).toBe(sorted[0]);

});

