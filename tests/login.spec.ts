import { test, expect } from '@playwright/test';
import { login } from './helpers/login';
import { VALID_USER, LOCKED_USER, WRONG_USERNAME_USER } from './helpers/users';

test.describe('Login', () => {
  test('valid user can log in and sees the shop', async ({ page }) => {
    await login(page, VALID_USER);
    await expect(page.locator('[data-test="shop_screen"]')).toBeVisible();
    await expect(page.locator('[data-test="add_to_cart_1"]')).toBeVisible();
  });

  test('locked out user sees "account has been locked out" error', async ({ page }) => {
    await login(page, LOCKED_USER);
    await expect(page.locator('[data-test="login_error"]')).toHaveText('Sorry, this account has been locked out.');
    await expect(page.locator('[data-test="login_screen"]')).toBeVisible();
  });

  test('wrong username shows "do not match any user" error', async ({ page }) => {
    await login(page, WRONG_USERNAME_USER);
    await expect(page.locator('[data-test="login_error"]')).toHaveText('Username and password do not match any user');
    await expect(page.locator('[data-test="login_screen"]')).toBeVisible();
  });

  test('cannot log in without accepting the terms', async ({ page }) => {
    await login(page, VALID_USER, false);
    await expect(page.locator('[data-test="login_terms"]')).not.toBeChecked();
    await expect(page.locator('[data-test="login_error"]')).toHaveText('You must accept the terms and conditions to log in');
    await expect(page.locator('[data-test="login_screen"]')).toBeVisible();
  });

  test('user can log out and returns to the login page', async ({ page }) => {
    await login(page, VALID_USER);
    await expect(page.locator('[data-test="shop_screen"]')).toBeVisible();

    await page.locator('[data-test="logout_button"]').click();
    await expect(page.locator('[data-test="login_screen"]')).toBeVisible();
    await expect(page).toHaveURL(/#\/login$/);
    // The fields are empty again after logging out.
    await expect(page.locator('[data-test="login_username"]')).toHaveValue('');
  });
});
