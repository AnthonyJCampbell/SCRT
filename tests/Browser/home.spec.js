import { expect, expectAccessible, test } from './support.js';

test('the start page loads, looks right and is accessible', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Deel een geheim' })).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 249)');
    await expectAccessible(page);
});
