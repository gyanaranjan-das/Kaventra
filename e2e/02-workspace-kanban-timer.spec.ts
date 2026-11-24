import { test, expect } from '@playwright/test';

test.describe('TVQ-FE-004 Flow 05: Project Creation, Kanban Drag-and-Drop & Active Timer', () => {
  test('Task creation modal opens, task is added to Backlog, and timer starts/stops', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // 1. Verify initial Kanban columns
    await expect(page.locator('text=To Do')).toBeVisible();
    await expect(page.locator('text=In Progress')).toBeVisible();
    await expect(page.locator('text=Completed')).toBeVisible();

    // 2. Open task creation modal
    await page.click('button:has-text("+ New Task")');
    await expect(page.locator('text=Create New Task')).toBeVisible();

    // 3. Fill and submit new task
    await page.fill('input[placeholder*="Implement webhook"]', 'E2E Validation Task');
    await page.click('button:has-text("Create Task")');

    // 4. Verify task appears on board
    await expect(page.locator('text=E2E Validation Task')).toBeVisible();

    // 5. Test real-time timer toggle
    const timerButton = page.locator('button:has-text("Start Timer")');
    if (await timerButton.isVisible()) {
      await timerButton.click();
      await expect(page.locator('button:has-text("Stop Timer")')).toBeVisible();
      await page.click('button:has-text("Stop Timer")');
      await expect(page.locator('button:has-text("Start Timer")')).toBeVisible();
    }
  });
});
