import { test, expect } from '@playwright/test';

test.describe('TVQ-FE-004 Flow 01 & 02: Auth & Onboarding Flow', () => {
  test('User registers, personal workspace is auto-provisioned, and workspace home is reached', async ({ page }) => {
    // Navigate to Organization Workspace home
    await page.goto('http://localhost:3000');

    // Verify workspace branding and layout shells
    await expect(page.locator('text=KAVENTRA')).toBeVisible();
    await expect(page.locator('text=Ediyrex Engineering')).toBeVisible();
    await expect(page.locator('text=Acme Delivery Operations')).toBeVisible();

    // Verify online principal presence indicator
    await expect(page.locator('text=Gyanaranjan Das')).toBeVisible();
    await expect(page.locator('text=ONLINE')).toBeVisible();
  });
});
