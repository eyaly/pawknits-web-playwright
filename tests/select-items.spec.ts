import { test, expect } from '@playwright/test';
import { login } from './helpers/login';
import { VALID_USER } from './helpers/users';

test.describe('Select items', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, VALID_USER);
    await expect(page.locator('[data-test="shop_screen"]')).toBeVisible();
  });

  test('adding items updates the cart badge', async ({ page }) => {
    // No badge while the cart is empty.
    await expect(page.locator('[data-test="cart_badge"]')).toBeHidden();

    await page.locator('[data-test="add_to_cart_2"]').click();
    await expect(page.locator('[data-test="cart_badge"]')).toHaveText('1');
    await expect(page.locator('[data-test="snackbar"]')).toHaveText('Grey blanket added to cart');

    await page.locator('[data-test="add_to_cart_5"]').click();
    await page.locator('[data-test="add_to_cart_2"]').click();
    await expect(page.locator('[data-test="cart_badge"]')).toHaveText('3');
  });

  test('cart shows the selected items, quantities and total', async ({ page }) => {
    await page.locator('[data-test="add_to_cart_2"]').click(); // Grey blanket $89
    await page.locator('[data-test="add_to_cart_2"]').click(); // Grey blanket $89
    await page.locator('[data-test="add_to_cart_3"]').click(); // US scarf $79

    await page.locator('[data-test="cart_button"]').click();
    await expect(page.locator('[data-test="cart_screen"]')).toBeVisible();
    await expect(page.locator('[data-test="cart_item_2"]')).toContainText('Grey blanket');
    await expect(page.locator('[data-test="quantity_2"]')).toHaveText('2');
    await expect(page.locator('[data-test="cart_item_3"]')).toContainText('US scarf');
    await expect(page.locator('[data-test="quantity_3"]')).toHaveText('1');
    await expect(page.locator('[data-test="cart_total"]')).toHaveText('$257.00');
  });
});
