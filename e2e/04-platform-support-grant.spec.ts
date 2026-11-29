import { test, expect } from '@playwright/test';

test.describe('TVQ-FE-004 Flow 14: Platform Super Admin Support Access Grant Flow', () => {
  test('Platform operator activates 60m support grant, verifies amber indicator, and revokes access', async ({ page }) => {
    await page.goto('http://localhost:3002');

    // 1. Verify Privileged Operator Console branding
    await expect(page.locator('text=KAVENTRA PLATFORM ADMIN')).toBeVisible();
    await expect(page.locator('text=PRIVILEGED OPERATOR CONSOLE')).toBeVisible();

    // 2. Click Authorize & Activate Time-Bound Grant
    await page.click('button:has-text("Authorize & Activate Time-Bound Grant")');

    // 3. Verify persistent amber support banner is displayed
    await expect(page.locator('text=SUPPORT ACCESS ACTIVE')).toBeVisible();

    // 4. Revoke access immediately
    await page.click('button:has-text("Revoke Access Now")');

    // 5. Banner disappears and returns to normal operator mode
    await expect(page.locator('text=SUPPORT ACCESS ACTIVE')).not.toBeVisible();
  });
});
