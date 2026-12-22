import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';

/**
 * Every browser test also fails when the page contacts another website or logs an error.
 */
export const test = base.extend({
    page: async ({ page, baseURL }, use) => {
        const otherWebsites = [];
        const errors = [];

        page.on('request', (request) => {
            if (!request.url().startsWith(baseURL)) otherWebsites.push(request.url());
        });
        page.on('console', (message) => {
            if (message.type() === 'error') errors.push(message.text());
        });
        page.on('pageerror', (error) => errors.push(error.message));

        await use(page);

        expect(otherWebsites, 'requests to other websites').toEqual([]);
        expect(errors, 'errors in the browser console').toEqual([]);
    },
});

/**
 * Scans the current page for accessibility problems, such as low contrast or a missing label.
 */
export async function expectAccessible(page) {
    const { violations } = await new AxeBuilder({ page }).analyze();

    expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
}

/** Presses Tab until the element has the focus, as someone without a mouse would. */
export async function tabTo(page, element) {
    for (let presses = 0; presses < 15; presses++) {
        await page.keyboard.press('Tab');
        if (await element.evaluate((node) => node === node.ownerDocument.activeElement)) return;
    }

    await expect(element, 'reachable with the Tab key').toBeFocused();
}

/** Makes a link on the start page, the way the sender does. */
export async function makeLink(page, secret = 'hunter2', { views } = {}) {
    if (!page.url().endsWith('/')) await page.goto('/');
    await page.getByLabel('Geheim', { exact: true }).fill(secret);
    if (views) await page.getByLabel('Max. keer te bekijken', { exact: true }).fill(`${views}`);
    await page.getByRole('button', { name: 'Deellink aanmaken' }).click();

    const link = page.locator('#link');
    await expect(link).toHaveText(/\/s\/.+#/);

    return link.textContent();
}

export { expect };
