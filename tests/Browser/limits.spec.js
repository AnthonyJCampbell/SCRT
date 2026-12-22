import { expect, expectAccessible, makeLink, tabTo, test } from './support.js';

const lifetime = (page, name) =>
    page.getByRole('group', { name: 'Vervalt na' }).getByRole('radio', { name, exact: true });
const views = (page) => page.getByLabel('Max. keer te bekijken', { exact: true });
const linkField = (page) => page.locator('#link');

/** Fills in a secret, presses the button and returns what the browser sent. */
async function send(page) {
    await page.getByLabel('Geheim', { exact: true }).fill('hunter2');
    const sent = page.waitForRequest((request) => request.method() === 'POST');
    await page.getByRole('button', { name: 'Deellink aanmaken' }).click();
    await expect(linkField(page)).toHaveText(/\/s\/.+#/);

    return (await sent).postDataJSON();
}

test('4.1 offers five lifetimes, with 1 day chosen, that work with a keyboard', async ({
    page,
}) => {
    await page.goto('/');
    for (const name of ['1 uur', '1 dag', '7 dagen', '30 dagen', 'Nooit']) {
        await expect(lifetime(page, name)).toBeVisible();
    }
    await expect(lifetime(page, '1 dag')).toBeChecked();
    await expectAccessible(page);

    await tabTo(page, lifetime(page, '1 dag'));
    await page.keyboard.press('ArrowDown');
    await expect(lifetime(page, '7 dagen')).toBeChecked();

    expect((await send(page)).expires_in).toBe('7d');
});

test('5.1 offers 1 to 10 views, with 1 chosen, that work with a keyboard', async ({ page }) => {
    await page.goto('/');
    await expect(views(page)).toHaveValue('1');
    await page.getByRole('button', { name: 'Kies een aantal' }).click();
    await expect(page.getByRole('button', { name: /^\d+$/ })).toHaveText(
        Array.from({ length: 10 }, (_, index) => `${index + 1}`),
    );
    await page.keyboard.press('Escape');

    await tabTo(page, views(page));
    await page.keyboard.press('ArrowUp');
    await expect(views(page)).toHaveValue('2');

    expect((await send(page)).views).toBe(2);
});

test.describe('in another time zone than the server', () => {
    test.use({ timezoneId: 'Asia/Tokyo' });

    test('4.3 shows with the link until when it works, in my own time', async ({ page }) => {
        await page.route('**/secrets', (route) =>
            route.fulfill({
                status: 201,
                json: { id: 'a'.repeat(22), expires_at: '2027-03-05T05:05:00Z' },
            }),
        );
        await page.goto('/');

        await send(page);

        await expect(page.getByText('Deze link werkt tot 5 maart 2027 om 14:05.')).toBeVisible();
        await expectAccessible(page);
    });
});

test('4.3 says with the link that it does not expire', async ({ page }) => {
    await page.goto('/');
    await lifetime(page, 'Nooit').check();

    expect((await send(page)).expires_in).toBe('never');

    await expect(page.getByText('Deze link verloopt niet.')).toBeVisible();
    await expect(page.getByText('Deze link werkt tot')).toBeHidden();
});

test('5.6 says with the secret how many views are left, and when it was the last', async ({
    page,
}) => {
    await page.goto('/');
    const link = await makeLink(page, 'hunter2', { views: 3 });

    for (const message of [
        'Dit geheim kan nog 2 keer worden bekeken.',
        'Dit geheim kan nog 1 keer worden bekeken.',
        'Dit was de laatste keer dat dit geheim bekeken kon worden.',
    ]) {
        // Leaving first, because going to the same page with another # does not load it again.
        await page.goto('/');
        await page.goto(link);
        await expect(page.getByText(message)).toBeHidden();

        await page.getByRole('button', { name: 'Toon geheim' }).click();

        await expect(page.locator('#secret-text')).toHaveText('hunter2');
        await expect(page.getByText(message)).toBeVisible();
        // The focus moves to this heading, so a screen reader reads the message out with it.
        const heading = page.getByRole('heading', { name: 'Inhoud', exact: true });
        await expect(heading).toBeFocused();
        await expect(heading).toHaveAccessibleDescription(message);
    }
    await expectAccessible(page);
});
