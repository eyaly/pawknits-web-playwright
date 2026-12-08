import { Page } from '@playwright/test';
import { User } from './users';

/**
 * Opens the login page, fills in the user, ticks the terms checkbox (unless acceptTerms is false)
 * and clicks Log in. It does not check the result: each test does its own verification.
 */
export async function login(page: Page, user: User, acceptTerms = true) {
  await page.goto('/');
  await page.locator('[data-test="login_username"]').fill(user.username);
  await page.locator('[data-test="login_password"]').fill(user.password);
  if (acceptTerms) {
    await page.locator('[data-test="login_terms"]').check();
  }
  await page.locator('[data-test="login_button"]').click();
}
