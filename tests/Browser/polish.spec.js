// The code inside page.evaluate runs in the browser.
/* global window, document, getComputedStyle, history, PageTransitionEvent */
import { expect, expectAccessible, makeLink, test } from './support.js';

const INCOMPLETE = 'Deze link is niet compleet. Kopieer de hele link en open hem opnieuw.';
const REOPEN = 'Open de link opnieuw om het secret nog een keer te bekijken.';
const WRONG_NUMBER = 'Kies een heel getal van 1 tot en met 9.999.';

const secretField = (page) => page.getByLabel('Geheim', { exact: true });
const views = (page) => page.getByLabel('Max. keer te bekijken', { exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const linkText = (page) => page.locator('#link');
const secretText = (page) => page.locator('#secret-text');

async function expectNoSidewaysScrolling(page) {
    const tooWide = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(tooWide, `sideways scrolling on ${page.url()}`).toBeLessThanOrEqual(0);
}

/** Tabs to every control and checks that it looks different with the focus than without. */
async function expectVisibleFocus(page, presses) {
    for (let press = 0; press < presses; press++) {
        await page.keyboard.press('Tab');
        const focused = await page.evaluate(() => {
            const { x, y, width, height } = document.activeElement.getBoundingClientRect();

            return {
                name: document.activeElement.outerHTML.slice(0, 80),
                clip: { x: x - 8, y: y - 8, width: width + 16, height: height + 16 },
            };
        });
        const options = { clip: focused.clip, fullPage: true, animations: 'disabled' };
        const withFocus = await page.screenshot(options);
        const element = await page.evaluateHandle(() => document.activeElement);
        await element.evaluate((node) => node.blur());
        const without = await page.screenshot(options);
        expect(withFocus.equals(without), `visible focus on ${focused.name}`).toBe(false);
        await element.evaluate((node) => node.focus({ focusVisible: true }));
    }
}

test('8.2 has enough contrast, a visible focus and no sideways scrolling at 375 pixels', async ({
    page,
    context,
}) => {
    await page.setViewportSize({ width: 375, height: 800 });
    const check = async () => {
        await expectAccessible(page);
        await expectNoSidewaysScrolling(page);
    };

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Secret aanmaken' })).toBeVisible();
    await check();
    await expectVisibleFocus(page, 5);
    await button(page, 'Deellink aanmaken').click();
    await expect(page.getByRole('alert')).not.toBeEmpty();
    await check();

    const link = await makeLink(page, 'x'.repeat(300), { views: 2 });
    await check();
    await expectVisibleFocus(page, 2);

    await page.goto(link.split('#')[0]);
    await expect(page.getByRole('alert')).toHaveText(INCOMPLETE);
    await check();
    await page.goto(link);
    await check();
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toBeVisible();
    await check();
    await button(page, 'Verberg').click();
    await check();

    // A second tab, because the browser logs the "not found" of this page as an error.
    const other = await context.newPage();
    await other.setViewportSize({ width: 375, height: 800 });
    await other.goto(`/s/${'a'.repeat(22)}`);
    await expect(other.getByRole('link', { name: 'Nieuwe link aanmaken' })).toBeVisible();
    await expectAccessible(other);
    await expectNoSidewaysScrolling(other);
});

test('8.3 replaces the form with the link, how long it works and two buttons', async ({ page }) => {
    await page.goto('/');

    const link = await makeLink(page);

    await expect(page.locator('#create-link')).toBeHidden();
    const heading = page.getByRole('heading', { name: 'Secret aangemaakt!' });
    await expect(heading).toBeFocused();
    for (const text of [
        'Deel de onderstaande link. De ontvanger heeft alleen de link nodig om het geheim te zien.',
        'Deze link werkt tot ',
        'Na 1 keer bekijken wordt het secret verwijderd.',
    ]) {
        await expect(page.getByText(text)).toBeVisible();
    }
    await expect(linkText(page)).toHaveText(link);
    await expect(button(page, 'Kopieer link')).toBeVisible();
    await expect(button(page, 'Nieuw secret')).toBeVisible();
    // Browsers bring back what was in a form field, and the link holds the key.
    expect(await linkText(page).evaluate((node) => node.matches('input, textarea'))).toBe(false);

    await button(page, 'Nieuw secret').click();
    await makeLink(page, 'hunter2', { views: 3 });
    await expect(page.getByText('Na 3 keer bekijken wordt het secret verwijderd.')).toBeVisible();
});

test('8.4 shows the whole link without scrolling inside a field', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const link = await makeLink(page);

    expect(link).toMatch(/\/s\/[A-Za-z0-9]{22,}#[A-Za-z0-9_-]{43}$/);
    await expect(linkText(page)).toBeInViewport({ ratio: 1 });
    // Nothing is cut off or has to be scrolled to, also not with "…".
    const hidden = await linkText(page).evaluate((node) => [
        node.scrollWidth - node.clientWidth,
        node.scrollHeight - node.clientHeight,
    ]);
    expect(Math.max(...hidden)).toBeLessThanOrEqual(0);
    await expectNoSidewaysScrolling(page);
});

test('8.5 brings back an empty form with the standard choices', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio', { name: '7d' }).check();
    const link = await makeLink(page, 'hunter2', { views: 3 });

    await button(page, 'Nieuw secret').click();

    await expect(secretField(page)).toBeFocused();
    await expect(secretField(page)).toHaveValue('');
    await expect(page.getByRole('radio', { name: '24u', exact: true })).toBeChecked();
    await expect(views(page)).toHaveValue('1');
    await expect(linkText(page)).toBeHidden();
    expect(await page.content()).not.toContain(link.split('#')[1]);
});

test('8.6 takes any whole number of views from 1 to 9,999, and nothing else', async ({ page }) => {
    await page.goto('/');
    const requests = [];
    page.on('request', (request) => requests.push(request.method()));
    await secretField(page).fill('hunter2');

    for (const typed of ['', '0', '-1', '10000', '2.5', 'abc']) {
        await views(page).clear();
        await views(page).pressSequentially(typed);
        await button(page, 'Deellink aanmaken').click();

        await expect(page.getByRole('alert'), `typed "${typed}"`).toHaveText(WRONG_NUMBER);
        await expect(views(page)).toBeFocused();
        await expect(secretField(page)).toHaveValue('hunter2');
    }
    expect(requests).toEqual([]);

    await views(page).fill('9999');
    const sent = page.waitForRequest((request) => request.method() === 'POST');
    await button(page, 'Deellink aanmaken').click();
    expect((await sent).postDataJSON().views).toBe(9999);
    await expect(linkText(page)).toBeVisible();
});

test('8.7 hides and shows the secret without counting a view', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.goto(await makeLink(page, 'verbergdit123'));
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toHaveText('verbergdit123');
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    const blurred = () =>
        secretText(page).evaluate((node) => {
            for (let element = node; element; element = element.parentElement) {
                if (getComputedStyle(element).filter.includes('blur')) return true;
            }

            return false;
        });
    const readOut = () => page.locator('body').ariaSnapshot();

    await button(page, 'Verberg').click();

    expect(await blurred()).toBe(true);
    expect(await readOut()).not.toContain('verbergdit123');
    // Not in the page at all, so the browser's inspector doesn't show it either.
    expect(await page.content()).not.toContain('verbergdit123');
    const hidden = await secretText(page).textContent();
    expect(hidden).toMatch(/^•+$/);
    await button(page, 'Kopieer').click();
    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('verbergdit123');

    await button(page, 'Toon').click();

    expect(await blurred()).toBe(false);
    expect(await readOut()).toContain('verbergdit123');
    await expect(button(page, 'Verberg')).toBeVisible();
    expect(requests).toEqual([]);

    // Just as many dots for a longer secret, so that they don't give away the length.
    await page.goto('/');
    await page.goto(await makeLink(page, 'een veel langer geheim\n'.repeat(20)));
    await button(page, 'Toon geheim').click();
    await button(page, 'Verberg').click();
    expect(await secretText(page).textContent()).toBe(hidden);
    await expect(page.getByRole('link', { name: 'Eigen secret aanmaken' })).toHaveAttribute(
        'href',
        /\/$/,
    );
});

test('8.8 says after a refresh how to see the secret again, without a button', async ({ page }) => {
    await page.goto('/');
    const link = await makeLink(page, 'ververs123', { views: 2 });
    await page.goto(link);
    // Refreshing before looking changes nothing.
    await page.reload();
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toHaveText('ververs123');

    await page.reload();

    await expect(page.getByRole('alert')).toHaveText(REOPEN);
    await expect(button(page, 'Toon geheim')).toBeHidden();
    await expect(secretText(page)).toBeHidden();
    expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain('ververs123');
    expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain(
        link.split('#')[1],
    );

    await page.goto(link);
    await expect(page.getByRole('alert')).toBeEmpty();
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toHaveText('ververs123');
});

test('8.9 says at once that a link is incomplete, until the whole link is pasted', async ({
    page,
}) => {
    await page.goto('/');
    const link = await makeLink(page);

    await page.goto(link.slice(0, -1));

    await expect(page.getByRole('alert')).toHaveText(INCOMPLETE);
    await expect(button(page, 'Toon geheim')).toBeHidden();

    await page.goto(link);

    await expect(page.getByRole('alert')).toBeEmpty();
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toHaveText('hunter2');
});

for (const width of [320, 375, 480]) {
    test(`8.2 shows the five lifetimes in one row of equal columns at ${width} pixels`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/');

        const boxes = await page
            .getByRole('radio')
            .evaluateAll((radios) => radios.map((radio) => radio.getBoundingClientRect().toJSON()));
        expect(boxes).toHaveLength(5);
        for (const box of boxes) {
            expect(box.top).toBeCloseTo(boxes[0].top, 0);
            expect(box.width).toBeCloseTo(boxes[0].width, 0);
        }
        await expectNoSidewaysScrolling(page);
    });
}

test('8.2 marks the chosen expiry when Windows replaces the colours', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/');

    const outline = (name) =>
        page
            .locator('label', { hasText: name })
            .evaluate((node) => getComputedStyle(node).outlineStyle);
    expect(await outline('24u')).toBe('solid');
    expect(await outline('7d')).toBe('none');
});

// The events are sent by hand for the reason given at 2.8 in show-secret.spec.js.
test('8.3 removes the link when the page is left, because it holds the key', async ({ page }) => {
    await page.goto('/');
    const link = await makeLink(page);

    await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );

    expect(await page.content()).not.toContain(link.split('#')[1]);
    await expect(linkText(page)).toBeHidden();
    await expect(secretField(page)).toHaveValue('');
});

test('8.9 uses up one view at most with a damaged link, and then hides the button', async ({
    page,
}) => {
    await page.goto('/');
    const link = await makeLink(page, 'hunter2', { views: 3 });
    const [address, key] = link.split('#');
    await page.goto(`${address}#${key.startsWith('A') ? 'B' : 'A'}${key.slice(1)}`);

    await button(page, 'Toon geheim').click();

    await expect(page.getByRole('alert')).toHaveText(/de link beschadigd is/);
    await expect(page.getByRole('alert')).toBeFocused();
    await expect(button(page, 'Toon geheim')).toBeHidden();

    await page.goto(link);
    await button(page, 'Toon geheim').click();
    await expect(secretText(page)).toHaveText('hunter2');
    await expect(page.getByText('Dit secret kan nog 1 keer bekeken worden.')).toBeVisible();
});

test('8.9 moves the focus to the message when an incomplete link is opened', async ({ page }) => {
    await page.goto('/');
    const link = await makeLink(page);

    await page.goto(link.split('#')[0]);

    await expect(page.getByRole('alert')).toBeFocused();
});
