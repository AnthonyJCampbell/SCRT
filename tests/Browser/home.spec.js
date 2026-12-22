import { expect, expectAccessible, test } from './support.js';

test('the start page loads, looks right and is accessible', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Secret aanmaken' })).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(21, 26, 25)');
    await expectAccessible(page);
});
