import { test, expect } from '@playwright/test';

test.describe('TVQ-FE-004 Flow 08: Client Deliverable Review and Approval State Machine', () => {
  test('Client portal displays deliverable, enters feedback, and issues approval decision', async ({ page }) => {
    await page.goto('http://localhost:3001');

    // 1. Verify Client Portal context and branding
    await expect(page.locator('text=Acme Corp — Client Portal')).toBeVisible();
    await expect(page.locator('text=Sarah Jenkins')).toBeVisible();
    await expect(page.locator('text=Brand Architecture & UI Design Kit')).toBeVisible();

    // 2. Enter revision feedback
    await page.fill('textarea[placeholder*="Provide specific feedback"]', 'Looks sharp, approved for production release.');

    // 3. Click Approve Deliverable
    await page.click('button:has-text("Approve Deliverable")');

    // 4. Verify approved milestone state
    await expect(page.locator('text=Deliverable officially approved')).toBeVisible();
  });
});
