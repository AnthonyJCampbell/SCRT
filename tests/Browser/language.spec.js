import { expect, expectAccessible, makeLink, tabTo, test } from './support.js';

const languages = (page) => page.getByRole('group', { name: 'Taal / Language' });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const pageLanguage = (page) => page.locator('html');

test('7.1 switches the language with the keyboard and shows which one is on', async ({ page }) => {
    await page.goto('/');
    await expect(button(page, 'NL Nederlands')).toHaveAttribute('aria-pressed', 'true');
    await expect(button(page, 'EN English')).toHaveAttribute('aria-pressed', 'false');
    await expect(button(page, 'EN English')).toHaveText('EN');
    await expectAccessible(page);

    await tabTo(page, button(page, 'EN English'));
    await page.keyboard.press('Enter');

    await expect(pageLanguage(page)).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'Create a secret' })).toBeVisible();
    await expect(button(page, 'EN English')).toHaveAttribute('aria-pressed', 'true');
    await expectAccessible(page);

    await button(page, 'NL Nederlands').click();
    await expect(page.getByRole('heading', { name: 'Secret aanmaken' })).toBeVisible();
});

test('7.3 keeps the key, sends nothing and uses no view when switching', async ({ page }) => {
    await page.goto('/');
    const link = await makeLink(page);
    const key = link.split('#')[1];
    await page.goto(link);
    const requests = [];
    page.on('request', (request) => requests.push(request));

    await button(page, 'EN English').click();

    await expect(pageLanguage(page)).toHaveAttribute('lang', 'en');
    await expect(page).toHaveURL(link);
    // The only view is still there.
    await button(page, 'Show secret').click();
    await expect(page.locator('#secret-text')).toHaveText('hunter2');
    expect(requests.filter((request) => request.method() === 'POST')).toHaveLength(1);
    for (const request of requests) {
        const headers = JSON.stringify(await request.allHeaders());
        expect(`${request.url()}${headers}${request.postData() ?? ''}`).not.toContain(key);
    }
});

test('7.5 sets a cookie only when switching, and remembers the choice', async ({
    page,
    context,
}) => {
    await page.goto('/');
    await expect(languages(page)).toBeVisible();
    expect(await context.cookies()).toEqual([]);

    await button(page, 'EN English').click();
    await expect(pageLanguage(page)).toHaveAttribute('lang', 'en');

    const cookies = await context.cookies();
    expect(cookies).toHaveLength(1);
    expect(cookies[0]).toMatchObject({
        name: 'language',
        value: 'en',
        path: '/',
        sameSite: 'Lax',
    });
    const days = (cookies[0].expires - Date.now() / 1000) / 86_400;
    expect(Math.round(days)).toBe(365);
    const next = await context.newPage();
    await next.goto('/');
    await expect(pageLanguage(next)).toHaveAttribute('lang', 'en');
});

test('7.7 has no switch while a new link or a secret is on screen', async ({ page }) => {
    await page.goto('/');
    await button(page, 'EN English').click();
    const secretField = page.getByLabel('Secret', { exact: true });
    await secretField.fill('h');
    // Switching now would empty the form.
    await expect(languages(page)).toBeHidden();
    await secretField.fill('');
    await expect(languages(page)).toBeVisible();
    await secretField.fill('hunter2');

    await button(page, 'Create share link').click();

    const link = page.locator('#link');
    await expect(link).toHaveText(/\/s\/.+#/);
    await expect(languages(page)).toBeHidden();
    // 7.2: the date is in the language of the page.
    await expect(page.getByText(/This link works until [A-Z][a-z]+ \d{1,2}, \d{4}/)).toBeVisible();
    const address = await link.textContent();
    await button(page, 'New secret').click();
    await expect(languages(page)).toBeVisible();

    await page.goto(address);
    await expect(languages(page)).toBeVisible();
    await button(page, 'Show secret').click();
    await expect(page.locator('#secret-text')).toHaveText('hunter2');
    await expect(languages(page)).toBeHidden();
});

test('7.7 has no switch while a link is being made or a secret fetched', async ({ page }) => {
    // Keeps each request waiting until the test lets it go.
    let release;
    await page.route(/\/(secrets|s\/[\w-]+)$/, async (route) => {
        if (route.request().method() === 'POST') {
            await new Promise((resolve) => (release = resolve));
        }
        await route.continue();
    });
    await page.goto('/');
    await page.getByLabel('Geheim', { exact: true }).fill('hunter2');
    await button(page, 'Deellink aanmaken').click();
    await expect.poll(() => release).toBeDefined();
    // Emptied by hand, so that only the running request can be what hides the switch.
    await page.locator('#secret').evaluate((field) => (field.value = ''));
    await expect(languages(page)).toBeHidden();
    release();
    release = undefined;
    const link = await page.locator('#link').filter({ hasText: '#' }).textContent();

    await page.goto(link);
    await button(page, 'Toon geheim').click();
    await expect.poll(() => release).toBeDefined();
    await expect(languages(page)).toBeHidden();
    release();
    await expect(page.locator('#secret-text')).toHaveText('hunter2');
});

test('7.8 counts the characters, written the way the language does it', async ({ page }) => {
    await page.goto('/');
    const field = page.locator('#secret');
    const counter = page.locator('#counter');
    await expect(counter).toHaveText('0 / 5.000');

    await field.fill('x'.repeat(5001));
    await expect(counter).toHaveText('5.001 / 5.000');
    await expect(counter).toHaveCSS('color', 'rgb(255, 161, 152)');
    await expect(field).toHaveValue('x'.repeat(5001));

    await field.fill('hunter2');
    await expect(counter).toHaveText('7 / 5.000');
    await page.getByRole('button', { name: 'Deellink aanmaken' }).click();
    await page.getByRole('button', { name: 'Nieuw secret' }).click();
    await expect(counter).toHaveText('0 / 5.000');

    await button(page, 'EN English').click();
    await expect(counter).toHaveText('0 / 5,000');
});

test('7.1 keeps the switch next to the word mark on a very narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 280, height: 700 });
    await page.goto('/');

    const wordMark = await page.getByRole('link', { name: 'SCRT' }).boundingBox();
    const languages = await page.getByRole('group', { name: 'Taal / Language' }).boundingBox();

    expect(languages.x).toBeGreaterThanOrEqual(wordMark.x + wordMark.width);
    expect(languages.x + languages.width).toBeLessThanOrEqual(280);
});
