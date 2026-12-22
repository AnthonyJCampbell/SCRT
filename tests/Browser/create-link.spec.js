import { test as testAllowingConsoleErrors } from '@playwright/test';
import { expect, expectAccessible, makeLink, tabTo, test } from './support.js';

const secretField = (page) => page.getByLabel('Geheim', { exact: true });
const linkField = (page) => page.locator('#link');
const makeButton = (page) => page.getByRole('button', { name: 'Deellink aanmaken' });
const copyButton = (page) => page.getByRole('button', { name: 'Kopieer link' });

/** Splits a link into its parts, and fails when it doesn't have the agreed shape. */
function readLink(link, baseURL) {
    const match = link.match(/^(.*)\/s\/([A-Za-z0-9]{22,})#([A-Za-z0-9_-]{43})$/);

    expect(match, `shape of the link ${link}`).not.toBeNull();
    expect(match[1]).toBe(baseURL);

    return { id: match[2], key: match[3] };
}

/** Opens what the browser sent with the key from the link, the way the receiver will. */
async function open({ ciphertext, iv }, key) {
    const bytes = (text) => Buffer.from(text, 'base64url');
    const imported = await crypto.subtle.importKey('raw', bytes(key), 'AES-GCM', false, [
        'decrypt',
    ]);
    const filled = Buffer.from(
        await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: bytes(iv) },
            imported,
            bytes(ciphertext),
        ),
    );

    // Two bytes with the length of the text, the text, and filling up to a fixed size.
    return filled.subarray(2, 2 + filled.readUInt16BE(0)).toString();
}

/** Records every request from now on, with everything in it that reaches a server. */
function recordRequests(page) {
    const requests = [];

    page.on('request', (request) => requests.push(request));

    return {
        requests,
        async everythingSent() {
            const parts = await Promise.all(
                requests.map(async (request) =>
                    [
                        request.url(),
                        JSON.stringify(await request.allHeaders()),
                        request.postDataBuffer()?.toString() ?? '',
                    ].join('\n'),
                ),
            );

            return parts.join('\n');
        },
    };
}

/** The ways a text could be hidden in a request without being locked. */
function disguises(data) {
    const buffer = Buffer.from(data);
    const text = buffer.toString();

    return [
        text,
        encodeURIComponent(text),
        new URLSearchParams({ x: text }).toString().slice(2),
        buffer.toString('base64').replace(/=+$/, ''),
        buffer.toString('base64url'),
        buffer.toString('hex'),
    ];
}

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

for (const [name, secret] of [
    ['of 1 character', 'a'],
    ['with line breaks, spaces, accents and emoji', '  één\n\n  twee 🔑  '],
    ['of 5,000 characters of 3 bytes', '€'.repeat(5000)],
    ['of 5,000 characters counted as emoji', '🔑'.repeat(2500)],
]) {
    test(`1.1 makes a link for a secret ${name}`, async ({ page, baseURL }) => {
        const sent = page.waitForRequest((request) => request.method() === 'POST');

        const link = await makeLink(page, secret);

        const { key } = readLink(link, baseURL);
        expect(await open((await sent).postDataJSON(), key)).toBe(secret);
    });
}

test('1.2 copies exactly the link and says so', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const link = await makeLink(page, 'hunter2');
    await expect(page.getByText('Gekopieerd')).toBeHidden();

    await copyButton(page).click();

    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
});

for (const [name, secret, message] of [
    ['is empty', '', 'Vul eerst een secret in.'],
    [
        'is 1 character too long',
        'a'.repeat(5001),
        'Je secret is te lang. Het mag hooguit 5.000 tekens zijn.',
    ],
    [
        'is too long because emoji count double',
        `${'🔑'.repeat(2500)}a`,
        'Je secret is te lang. Het mag hooguit 5.000 tekens zijn.',
    ],
    [
        'is a very long pasted key',
        'k'.repeat(20000),
        'Je secret is te lang. Het mag hooguit 5.000 tekens zijn.',
    ],
]) {
    test(`1.3 explains, keeps the text and sends nothing when the secret ${name}`, async ({
        page,
    }) => {
        await page.waitForLoadState('networkidle');
        const { requests } = recordRequests(page);
        await secretField(page).fill(secret);

        await makeButton(page).click();

        await expect(page.getByRole('alert')).toHaveText(message);
        await expect(secretField(page)).toHaveValue(secret);
        await expect(linkField(page)).toBeHidden();
        expect(requests.map((request) => request.url())).toEqual([]);
    });
}

// Chromium logs a failed request as a console error, so these use the test without that check.
for (const [name, fail] of [
    ['refuses the data', (route) => route.fulfill({ status: 422, json: { message: 'No' } })],
    ['has an error', (route) => route.fulfill({ status: 500, body: 'Server Error' })],
    ['cannot be reached', (route) => route.abort('connectionrefused')],
]) {
    testAllowingConsoleErrors(
        `1.4 says so, keeps the text and allows another try when the server ${name}`,
        async ({ page }) => {
            await page.route('**/secrets', fail);
            await secretField(page).fill('hunter2');

            await makeButton(page).click();

            await expect(page.getByRole('alert')).toHaveText(
                'Het maken van de link is niet gelukt. Probeer het opnieuw.',
            );
            await expect(secretField(page)).toHaveValue('hunter2');
            await expect(linkField(page)).toBeHidden();

            await page.unroute('**/secrets');
            await makeButton(page).click();

            await expect(linkField(page)).toHaveText(/\/s\//);
            await expect(page.getByText('Het maken van de link is niet gelukt')).toBeHidden();
        },
    );
}

// The browser logs the refusal as a console error, so this uses the test without that check.
testAllowingConsoleErrors(
    '6.6 says to try again in a minute and keeps the text and choices',
    async ({ page }) => {
        await page.route('**/secrets', (route) =>
            route.fulfill({
                status: 429,
                headers: { 'Retry-After': '60' },
                json: { message: 'Too Many Attempts.' },
            }),
        );
        await secretField(page).fill('hunter2');
        await page.getByRole('radio', { name: '7 dagen' }).check();
        await page.getByLabel('Max. keer te bekijken', { exact: true }).fill('3');

        await makeButton(page).click();

        await expect(page.getByRole('alert')).toHaveText(
            'Je hebt veel links achter elkaar gemaakt. Probeer het over een minuut opnieuw.',
        );
        await expect(secretField(page)).toHaveValue('hunter2');
        await expect(page.getByRole('radio', { name: '7 dagen' })).toBeChecked();
        await expect(page.getByLabel('Max. keer te bekijken', { exact: true })).toHaveValue('3');
        await expect(linkField(page)).toBeHidden();
    },
);

test('1.5 works with only a keyboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await tabTo(page, secretField(page));
    await page.keyboard.type('hunter2');
    await tabTo(page, makeButton(page));
    await page.keyboard.press('Enter');
    await expect(linkField(page)).toHaveText(/\/s\//);
    await tabTo(page, copyButton(page));
    await page.keyboard.press('Enter');

    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
});

test('1.5 has no accessibility problems before, after an error and with a link', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await expect(secretField(page)).toBeVisible();
    await expectAccessible(page);

    await makeButton(page).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expectAccessible(page);

    await makeLink(page, 'hunter2');
    await copyButton(page).click();
    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
    await expectAccessible(page);
});

test('1.6 never sends the secret or the key', async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const secret = 'Geheim wachtwoord ü>>>???~~~';
    const recorded = recordRequests(page);
    await page.reload();

    const { key } = readLink(await makeLink(page, secret), baseURL);
    await copyButton(page).click();
    await page.waitForLoadState('networkidle');

    const sent = await recorded.everythingSent();
    for (const value of [...disguises(secret), key, ...disguises(Buffer.from(key, 'base64url'))]) {
        expect(sent).not.toContain(value);
    }

    const posts = recorded.requests.filter((request) => request.method() === 'POST');
    expect(posts).toHaveLength(1);
    expect(Object.keys(posts[0].postDataJSON()).sort()).toEqual([
        'ciphertext',
        'expires_in',
        'iv',
        'views',
    ]);
});

test('1.6 removes the secret from the text field once the link is there', async ({ page }) => {
    await makeLink(page, 'hunter2');

    await expect(secretField(page)).toHaveValue('');
});

/** Holds back the server's answer until the test calls the returned function with what should happen. */
async function holdAnswer(page) {
    const { promise, resolve } = Promise.withResolvers();
    await page.route('**/secrets', async (route) => (await promise)(route));

    return resolve;
}

test('1.1 locks the text field while the link is being made', async ({ page }) => {
    const answer = await holdAnswer(page);
    await secretField(page).fill('hunter2');
    await makeButton(page).click();

    await expect(secretField(page)).not.toBeEditable();

    answer((route) => route.continue());
    await expect(linkField(page)).toBeVisible();
    await expect(secretField(page)).toBeEditable();
});

testAllowingConsoleErrors('1.1 unlocks the text field after a failure', async ({ page }) => {
    const answer = await holdAnswer(page);
    await secretField(page).fill('hunter2');
    await makeButton(page).click();
    await expect(secretField(page)).not.toBeEditable();

    answer((route) => route.abort());

    await expect(secretField(page)).toBeEditable();
});

test('1.1 makes one link when the button is pressed again while waiting', async ({ page }) => {
    const { requests } = recordRequests(page);
    const answer = await holdAnswer(page);
    await secretField(page).fill('hunter2');

    await makeButton(page).press('Enter');
    await makeButton(page).press('Enter');
    // Forced, because Playwright otherwise waits until the button is available again.
    await makeButton(page).click({ force: true });
    answer((route) => route.continue());

    await expect(linkField(page)).toBeVisible();
    expect(requests.filter((request) => request.method() === 'POST')).toHaveLength(1);
});

test('1.1 keeps the link when the second click of a double click comes after it', async ({
    page,
}) => {
    await secretField(page).fill('hunter2');
    await makeButton(page).hover();
    await page.mouse.down();
    await page.mouse.up();
    await expect(linkField(page)).toBeVisible();

    await page.mouse.down({ clickCount: 2 });
    await page.mouse.up({ clickCount: 2 });

    await expect(linkField(page)).toBeVisible();
    await expect(page.getByRole('alert')).toBeHidden();
});

for (const [name, secret] of [
    ['empty', ''],
    ['too long', 'a'.repeat(5001)],
]) {
    test(`1.1 hides an earlier link when the next secret is ${name}`, async ({ page }) => {
        await makeLink(page, 'hunter2');
        await page.getByRole('button', { name: 'Nieuw secret' }).click();
        await secretField(page).fill(secret);

        await makeButton(page).click();

        await expect(page.getByRole('alert')).not.toBeEmpty();
        await expect(linkField(page)).toBeHidden();
    });
}

test('1.2 gives the reason and does not claim success when copying fails', async ({ page }) => {
    await makeLink(page, 'hunter2');
    await page.evaluate(() => {
        navigator.clipboard.writeText = () => Promise.reject(new Error('No permission'));
    });

    await copyButton(page).click();

    await expect(page.getByRole('status')).toHaveText(
        'Kopiëren is niet gelukt. Selecteer de link en kopieer hem zelf.',
    );
});

testAllowingConsoleErrors(
    '1.4 gives up after 10 seconds without an answer and allows another try',
    async ({ page }) => {
        await holdAnswer(page);
        await secretField(page).fill('hunter2');

        await makeButton(page).click();

        await expect(page.getByRole('alert')).toHaveText(
            'Het maken van de link is niet gelukt. Probeer het opnieuw.',
            { timeout: 15_000 },
        );
        await expect(secretField(page)).toHaveValue('hunter2');

        await page.unroute('**/secrets');
        await makeButton(page).click();
        await expect(linkField(page)).toHaveText(/\/s\//);
    },
);

for (const [name, removeFeature] of [
    ['base64url', () => delete Uint8Array.prototype.toBase64],
    ['encryption', () => Object.defineProperty(crypto, 'subtle', { value: undefined })],
]) {
    test(`1.4 tells a visitor whose browser has no ${name} to update it`, async ({ page }) => {
        await page.addInitScript(removeFeature);
        await page.reload();
        await secretField(page).fill('hunter2');

        await makeButton(page).click();

        await expect(page.getByRole('alert')).toHaveText(
            'Je browser is te oud voor SCRT. Werk hem bij of gebruik een andere browser.',
        );
        await expect(secretField(page)).toHaveValue('hunter2');
    });
}

for (const [name, secret, message] of [
    ['empty', '', 'Vul eerst een secret in.'],
    ['too long', 'a'.repeat(5001), 'Je secret is te lang. Het mag hooguit 5.000 tekens zijn.'],
]) {
    test(`1.5 leads to the text field and its error when the secret is ${name}`, async ({
        page,
    }) => {
        await secretField(page).fill(secret);
        await makeButton(page).click();

        await expect(secretField(page)).toBeFocused();
        await expect(secretField(page)).toHaveAttribute('aria-invalid', 'true');
        await expect(secretField(page)).toHaveAccessibleDescription(message);

        await makeLink(page, 'hunter2');
        await expect(secretField(page)).not.toHaveAttribute('aria-invalid', 'true');
        await expect(secretField(page)).toHaveAccessibleDescription('');
    });
}

test('1.5 says that the link is being made', async ({ page }) => {
    const answer = await holdAnswer(page);
    await secretField(page).fill('hunter2');
    await makeButton(page).click();

    await expect(page.getByRole('status')).toHaveText('Link wordt gemaakt…');

    answer((route) => route.continue());
    await expect(linkField(page)).toBeVisible();
    await expect(page.getByRole('status')).toBeEmpty();
});

test('1.6 asks the browser not to keep or share what is in the fields', async ({ page }) => {
    await expect(secretField(page)).toHaveAttribute('autocomplete', 'off');
    await expect(secretField(page)).toHaveAttribute('spellcheck', 'false');
    await expect(secretField(page)).toHaveAttribute('writingsuggestions', 'false');
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('1.6 explains that JavaScript is needed', async ({ page }) => {
        // Playwright's getByText skips everything inside <noscript>.
        const message = page.locator('noscript p');

        await expect(message).toBeVisible();
        await expect(message).toHaveText('Zet JavaScript aan om een link te maken.');
    });

    test('1.6 pressing the button does not send the secret', async ({ page }) => {
        const recorded = recordRequests(page);
        await secretField(page).fill('nietversturen123');

        // Forced, because a button that is switched off is a fine answer too.
        await makeButton(page).click({ force: true });
        // There is nothing to wait for when all is well, so give a form time to be sent.
        await page.waitForTimeout(1000);

        const sent = await recorded.everythingSent();
        for (const value of disguises('nietversturen123')) expect(sent).not.toContain(value);
        expect(page.url()).not.toContain('nietversturen123');
    });
});
