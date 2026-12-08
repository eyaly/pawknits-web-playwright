import { test, expect } from '@playwright/test';
import { login } from './helpers/login';
import { VALID_USER } from './helpers/users';
import { APPROVED_CARD, DECLINED_CARD, SHIPPING } from './helpers/checkout-data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    // Log in, add the Grey blanket ($89) and open the checkout page.
    await login(page, VALID_USER);
    await expect(page.locator('[data-test="shop_screen"]')).toBeVisible();
    await page.locator('[data-test="add_to_cart_2"]').click();
    await page.locator('[data-test="cart_button"]').click();
    await page.locator('[data-test="checkout_button"]').click();
    await expect(page.locator('[data-test="checkout_screen"]')).toBeVisible();
    await expect(page.locator('[data-test="checkout_total"]')).toHaveText('$89.00');

    await page.locator('[data-test="checkout_name"]').fill(SHIPPING.name);
    await page.locator('[data-test="checkout_address"]').fill(SHIPPING.address);
  });

  test('approved card completes the order', async ({ page }) => {
    await page.locator('[data-test="checkout_card_number"]').fill(APPROVED_CARD.number);
    await page.locator('[data-test="checkout_expiry"]').fill(APPROVED_CARD.expiry);
    await page.locator('[data-test="checkout_cvv"]').fill(APPROVED_CARD.cvv);
    await page.locator('[data-test="pay_button"]').click();

    // The demo payment takes about 1.5 seconds; expect() waits for it.
    await expect(page.locator('[data-test="order_complete_title"]')).toHaveText('Payment successful!');
    await expect(page.locator('[data-test="order_number"]')).toHaveText(/^Order PK-\d{6}$/);
    await expect(page.locator('[data-test="order_amount"]')).toHaveText('Charged $89.00 (demo)');
    // The cart is empty after paying.
    await expect(page.locator('[data-test="cart_badge"]')).toBeHidden();
  });

  test('declined card shows a payment error and stays on checkout', async ({ page }) => {
    await page.locator('[data-test="checkout_card_number"]').fill(DECLINED_CARD.number);
    await page.locator('[data-test="checkout_expiry"]').fill(DECLINED_CARD.expiry);
    await page.locator('[data-test="checkout_cvv"]').fill(DECLINED_CARD.cvv);
    await page.locator('[data-test="pay_button"]').click();

    await expect(page.locator('[data-test="payment_error"]')).toHaveText(
      'Your card was declined. Try the demo card 4242 4242 4242 4242.',
    );
    await expect(page.locator('[data-test="checkout_screen"]')).toBeVisible();
    await expect(page).toHaveURL(/#\/checkout$/);
    // The item is still in the cart, so the user can try another card.
    await expect(page.locator('[data-test="cart_badge"]')).toHaveText('1');
    await expect(page.locator('[data-test="pay_button"]')).toBeEnabled();
  });
});
