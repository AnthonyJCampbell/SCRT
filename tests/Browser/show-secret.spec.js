// The code inside page.evaluate runs in the browser.
/* global window, document, history, location, PageTransitionEvent */
import { test as testAllowingConsoleErrors } from '@playwright/test';
import { expect, expectAccessible, test } from './support.js';

const INCOMPLETE = 'Deze link is niet compleet. Kopieer de hele link en open hem opnieuw.';
const UNAVAILABLE = 'Dit geheim is niet meer beschikbaar. Het is al bekeken of de link klopt niet.';
const FAILED = 'Het ophalen van het geheim is niet gelukt. Probeer het opnieuw.';
const DAMAGED =
    'Dit geheim kan niet worden geopend, omdat de link beschadigd is. Vraag de afzender om een nieuwe link.';
const TOO_OLD = 'Je browser is te oud voor SCRT. Werk hem bij of gebruik een andere browser.';
const WIPED =
    'Het geheim is van deze pagina gewist. Heb je het niet bewaard? Vraag de afzender om een nieuwe link.';

// The server only accepts requests that a browser marks as coming from our own page.
const FROM_OUR_PAGE = { 'Sec-Fetch-Site': 'same-origin' };

const showButton = (page) => page.getByRole('button', { name: 'Toon geheim' });
const copyButton = (page) => page.getByRole('button', { name: 'Kopieer geheim' });
const secretText = (page) => page.locator('#secret-text');
const alert = (page) => page.getByRole('alert');

/** Makes a link on the start page, the way the sender does. */
async function makeLink(page, secret = 'hunter2') {
    await page.goto('/');
    await page.getByLabel('Geheim', { exact: true }).fill(secret);
    await page.getByRole('button', { name: 'Maak link' }).click();

    const linkField = page.getByRole('textbox', { name: 'Link', exact: true });
    await expect(linkField).toHaveValue(/\/s\/.+#/);

    return linkField.inputValue();
}

async function openLink(page, secret) {
    const link = await makeLink(page, secret);
    await page.goto(link);

    return link;
}

async function expectSecret(page, secret) {
    await expect(secretText(page)).toBeVisible();
    // Not toHaveText, because that ignores differences in spaces and line breaks.
    expect(await secretText(page).textContent()).toBe(secret);
    await expect(alert(page)).toBeEmpty();
}

/** Records every request from now on. */
function recordRequests(page) {
    const requests = [];
    page.on('request', (request) => requests.push(request));

    return requests;
}

const posts = (requests) => requests.filter((request) => request.method() === 'POST');

/** Holds back the server's answer until the test calls the returned function with what should happen. */
async function holdAnswer(page) {
    const { promise, resolve } = Promise.withResolvers();
    await page.route('**/s/*', async (route) => (await promise)(route));

    return resolve;
}

/** Presses Tab until the element has the focus, as someone without a mouse would. */
async function tabTo(page, element) {
    for (let presses = 0; presses < 15; presses++) {
        await page.keyboard.press('Tab');
        if (await element.evaluate((node) => node === node.ownerDocument.activeElement)) return;
    }

    await expect(element, 'reachable with the Tab key').toBeFocused();
}

test('2.1 shows the button, and nothing of the secret, until it is pressed', async ({ page }) => {
    const created = page.waitForRequest((request) => request.method() === 'POST');
    const link = await makeLink(page, 'nogniettonen123');
    const { ciphertext, iv } = (await created).postDataJSON();
    const requests = recordRequests(page);

    await page.goto(link);
    await page.waitForLoadState('networkidle');

    await expect(showButton(page)).toBeVisible();
    await expect(secretText(page)).toBeHidden();
    await expect(copyButton(page)).toBeHidden();
    const html = await page.content();
    for (const value of ['nogniettonen123', ciphertext.slice(0, 40), iv]) {
        expect(html).not.toContain(value);
    }
    expect(posts(requests)).toEqual([]);
});

for (const [name, secret] of [
    ['with line breaks, spaces, accents and emoji', '  één\n\n    twee  drie\t🔑 👨‍👩‍👧  '],
    ['with HTML, as plain text', '<img src=x onerror=alert(1)> <b>vet</b> &amp; </script>'],
    ['with a line break at the start and the end', '\nhunter2\n'],
    ['of 5,000 characters of 3 bytes', '€'.repeat(5000)],
]) {
    test(`2.2 shows exactly a secret ${name}`, async ({ page }) => {
        await openLink(page, secret);

        await showButton(page).click();

        await expectSecret(page, secret);
        await expect(page.getByText('Geheim', { exact: true })).toBeVisible();
        await expect(secretText(page).locator('*:not(br)')).toHaveCount(0);
        // Browsers bring back what was in a form field, so the secret must not be in one.
        expect(await secretText(page).evaluate((node) => node.matches('input, textarea'))).toBe(
            false,
        );
        // innerText is what is on the screen: spaces and line breaks are not squeezed together.
        if (!secret.endsWith('\n')) expect(await secretText(page).innerText()).toBe(secret);
    });
}

test('1.6 sends nothing of the key or the secret when showing it', async ({ page }) => {
    const link = await makeLink(page, 'nietversturen123');
    const [address, key] = link.split('#');
    const requests = recordRequests(page);
    await page.goto(link);

    await showButton(page).click();
    await expectSecret(page, 'nietversturen123');

    expect(posts(requests).map((request) => request.url())).toEqual([address]);
    for (const request of requests) {
        const sent = [
            request.url(),
            JSON.stringify(await request.allHeaders()),
            request.postData() ?? '',
        ].join('\n');
        expect(sent).not.toContain(key);
        expect(sent).not.toContain('nietversturen123');
    }
});

test('2.2 asks once and shows the secret when the button is pressed again while waiting', async ({
    page,
}) => {
    await openLink(page);
    const requests = recordRequests(page);
    const answer = await holdAnswer(page);

    await showButton(page).press('Enter');
    await showButton(page).press('Enter');
    // Forced, because Playwright otherwise waits until the button is available again.
    await showButton(page).click({ force: true });
    answer((route) => route.continue());

    await expectSecret(page, 'hunter2');
    expect(posts(requests)).toHaveLength(1);
});

test('2.2 keeps the secret when the second click of a double click comes after it', async ({
    page,
}) => {
    await openLink(page);
    const requests = recordRequests(page);

    await showButton(page).hover();
    await page.mouse.down();
    await page.mouse.up();
    await expect(secretText(page)).toBeVisible();
    await page.mouse.down({ clickCount: 2 });
    await page.mouse.up({ clickCount: 2 });
    await page.waitForLoadState('networkidle');

    await expectSecret(page, 'hunter2');
    expect(posts(requests)).toHaveLength(1);
});

for (const [name, removeFeature] of [
    ['base64url', () => delete Uint8Array.prototype.toBase64],
    ['encryption', () => Object.defineProperty(crypto, 'subtle', { value: undefined })],
]) {
    test(`2.2 asks to update a browser without ${name}, and leaves the secret alone`, async ({
        page,
    }) => {
        const link = await makeLink(page);
        await page.addInitScript(removeFeature);
        await page.goto(link);
        await page.waitForLoadState('networkidle');
        const requests = recordRequests(page);

        await showButton(page).click();

        await expect(alert(page)).toHaveText(TOO_OLD);
        expect(requests.map((request) => request.url())).toEqual([]);
        await expectAccessible(page);
    });
}

test('2.3 copies exactly the secret and says so', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const secret = '  één\n\n  <b>twee</b> 🔑  ';
    await openLink(page, secret);
    await showButton(page).click();
    await expect(page.getByText('Gekopieerd')).toBeHidden();

    await copyButton(page).click();

    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.replaceAll('\r\n', '\n')).toBe(secret); // Windows has its own line breaks.
});

test('2.3 does not claim success when copying fails', async ({ page }) => {
    await openLink(page);
    await showButton(page).click();
    await expect(secretText(page)).toBeVisible();
    await page.evaluate(() => {
        navigator.clipboard.writeText = () => Promise.reject(new Error('No permission'));
    });

    await copyButton(page).click();

    await expect(page.getByRole('status')).not.toBeEmpty();
    await expect(page.getByRole('status')).not.toHaveText('Gekopieerd');
});

test('2.4 works with only a keyboard and tells a screen reader that the secret is there', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openLink(page);
    // A screen reader only announces changes in a "live region" that was there beforehand.
    await page.evaluate(() => {
        window.liveRegions = [
            ...document.querySelectorAll('[aria-live], [role=status], [role=alert]'),
        ];
    });

    await tabTo(page, showButton(page));
    await page.keyboard.press('Enter');
    await expect(secretText(page)).toBeVisible();

    // Either the focus moves to the secret or its heading, or the secret is in a live region.
    await expect
        .poll(() =>
            page.evaluate(() => {
                const secret = document.getElementById('secret-text');
                const focused = document.activeElement;
                const movedToIt =
                    focused !== document.body &&
                    (focused.contains(secret) || focused.textContent.trim() === 'Geheim');

                return movedToIt || window.liveRegions.some((region) => region.contains(secret));
            }),
        )
        .toBe(true);

    await tabTo(page, copyButton(page));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
});

test('2.4 has no accessibility problems before, with the secret, after copying and after leaving', async ({
    page,
    context,
}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openLink(page);
    await expect(showButton(page)).toBeVisible();
    await expectAccessible(page);

    await showButton(page).click();
    await expect(secretText(page)).toBeVisible();
    await expectAccessible(page);

    await copyButton(page).click();
    await expect(page.getByRole('status')).toHaveText('Gekopieerd');
    await expectAccessible(page);

    await page.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expect(alert(page)).toHaveText(WIPED);
    await expectAccessible(page);
});

for (const [name, damage] of [
    ['is missing', () => ''],
    ['is only a #', () => '#'],
    ['is 1 character short', (key) => `#${key.slice(1)}`],
    ['is 1 character long', (key) => `#${key}A`],
    ['has a character that keys never have', (key) => `#${key.slice(1)}.`],
]) {
    test(`2.5 says the link is incomplete and asks nothing when the key ${name}`, async ({
        page,
    }) => {
        const link = await makeLink(page);
        const [address, key] = link.split('#');
        await page.goto(address + damage(key));
        await page.waitForLoadState('networkidle');
        const requests = recordRequests(page);

        await showButton(page).click();

        await expect(alert(page)).toHaveText(INCOMPLETE);
        expect(requests.map((request) => request.url())).toEqual([]);
        await expectAccessible(page);

        // Pasting the whole link in the same tab changes only the part after the #,
        // so the browser does not load the page again.
        await page.evaluate(() => (window.samePage = true));
        await page.goto(link);
        expect(await page.evaluate(() => window.samePage)).toBe(true);
        await showButton(page).click();

        await expectSecret(page, 'hunter2');
    });
}

// Chromium logs a failed request as a console error, so these use the test without that check.
for (const [name, fail] of [
    ['has an error', (route) => route.fulfill({ status: 500, body: 'Server Error' })],
    ['is down for maintenance', (route) => route.fulfill({ status: 503, body: 'Unavailable' })],
    ['cannot be reached', (route) => route.abort('connectionrefused')],
]) {
    testAllowingConsoleErrors(
        `2.6 says so, keeps the key and allows another try when the server ${name}`,
        async ({ page }) => {
            const link = await openLink(page);
            await page.route('**/s/*', fail);

            await showButton(page).click();

            await expect(alert(page)).toHaveText(FAILED);
            await expect(secretText(page)).toBeHidden();
            expect(page.url()).toBe(link);
            await expectAccessible(page);

            await page.unroute('**/s/*');
            await showButton(page).click();

            await expectSecret(page, 'hunter2');
        },
    );
}

testAllowingConsoleErrors(
    '2.6 gives up after 10 seconds without an answer and allows another try',
    async ({ page }) => {
        const link = await openLink(page);
        await holdAnswer(page);

        await showButton(page).click();

        await expect(alert(page)).toHaveText(FAILED, { timeout: 15_000 });
        expect(page.url()).toBe(link);

        await page.unroute('**/s/*');
        await showButton(page).click();
        await expectSecret(page, 'hunter2');
    },
);

// Going back loads the page of a used link, which Chromium logs as an error.
testAllowingConsoleErrors(
    '2.7 removes the key from the address and the history once the secret is shown',
    async ({ page }) => {
        const link = await openLink(page);
        const [address] = link.split('#');
        const entries = await page.evaluate(() => history.length);

        await showButton(page).click();
        await expect(secretText(page)).toBeVisible();

        await expect(page).toHaveURL(address);
        // The entry with the key is replaced. A new entry would leave the old one one step back.
        expect(await page.evaluate(() => history.length)).toBe(entries);
        await page.goto('/');
        await page.goBack();
        await expect(page).toHaveURL(address);
    },
);

// Playwright cannot test the real back button: it switches off the browser's memory of earlier pages,
// so the page would be loaded anew and the test would pass even without wiping. Instead we send the
// events that the browser sends when a page is put into that memory and taken out again.
// The back button and reopening a closed tab are also tried by hand.
test('2.8 wipes the secret when the page is left, and says so on return', async ({ page }) => {
    await openLink(page, 'wisdit123');
    await showButton(page).click();
    await expectSecret(page, 'wisdit123');
    const requests = recordRequests(page);

    await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );

    const held = await page.evaluate(() =>
        [
            document.documentElement.outerHTML,
            ...[...document.querySelectorAll('input, textarea, select, output')].flatMap(
                (field) => [field.value, field.defaultValue],
            ),
            location.href,
            document.title,
            window.name,
            JSON.stringify(history.state),
            JSON.stringify(localStorage),
            JSON.stringify(sessionStorage),
        ].join('\n'),
    );
    expect(held).not.toContain('wisdit123');

    await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    );

    await expect(alert(page)).toHaveText(WIPED);
    await expect(secretText(page)).toBeHidden();
    await expect(copyButton(page)).toBeHidden();
    expect(posts(requests)).toEqual([]);
});

test('2.8 moves the focus to the message on return', async ({ page }) => {
    await openLink(page);
    await showButton(page).click();
    await expectSecret(page, 'hunter2');

    await page.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });

    await expect(alert(page)).toBeFocused();
});

test('2.8 cancels the request when the page is left while waiting, and says so on return', async ({
    page,
}) => {
    await openLink(page, 'wisdit123');
    const cancelled = [];
    page.on('requestfailed', (request) => cancelled.push(request.method()));
    const answer = await holdAnswer(page);
    await showButton(page).click();

    await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );
    answer((route) => route.continue());
    await page.evaluate(() =>
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    );

    await expect(alert(page)).toHaveText(WIPED);
    await expect(secretText(page)).toBeHidden();
    expect(await page.content()).not.toContain('wisdit123');
    expect(cancelled).toEqual(['POST']);
});

test('2.8 still shows the secret after leaving the page before looking', async ({ page }) => {
    await openLink(page);

    await page.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expect(alert(page)).toBeEmpty();
    await showButton(page).click();

    await expectSecret(page, 'hunter2');
});

testAllowingConsoleErrors(
    '3.3 shows a page without the button when a used link is opened',
    async ({ page }) => {
        const link = await openLink(page);
        await showButton(page).click();
        await expectSecret(page, 'hunter2');

        // Away first: going straight to the link would only change the part after the #.
        await page.goto('/');
        await page.goto(link);

        await expect(
            page.getByRole('heading', { name: 'Geheim verlopen of niet gevonden' }),
        ).toBeVisible();
        await expect(
            page.getByText(
                'Dit geheim is niet meer beschikbaar. Het kan al bekeken of verlopen zijn, of het heeft nooit bestaan.',
            ),
        ).toBeVisible();
        await expect(showButton(page)).toHaveCount(0);
        await expectAccessible(page);

        await page.getByRole('link', { name: 'Nieuwe link maken' }).click();
        await expect(page).toHaveURL('/');
    },
);

testAllowingConsoleErrors(
    '3.3 says so when someone else was first while the page was open',
    async ({ page }) => {
        const link = await openLink(page);
        const other = await page.request.post(link.split('#')[0], { headers: FROM_OUR_PAGE });
        expect(other.status()).toBe(200);

        await showButton(page).click();

        await expect(alert(page)).toHaveText(UNAVAILABLE);
        await expect(secretText(page)).toBeHidden();
        await expect(copyButton(page)).toBeHidden();
        await expectAccessible(page);
    },
);

// The server cannot check the key, so the secret is gone after this. The story accepts that.
test('2.5 says the link is damaged when the key has the right length but is wrong', async ({
    page,
}) => {
    const [address, key] = (await makeLink(page)).split('#');
    await page.goto(`${address}#${key.startsWith('A') ? 'B' : 'A'}${key.slice(1)}`);

    await showButton(page).click();

    await expect(alert(page)).toHaveText(DAMAGED);
    await expect(secretText(page)).toBeHidden();
    await expect(copyButton(page)).toBeHidden();
    await expectAccessible(page);
});

test('3.7 says on the start page how long the secret is stored', async ({ page }) => {
    await page.goto('/');

    await expect(
        page.getByText('We bewaren de versleutelde versie tot het geheim is bekeken.'),
    ).toBeVisible();
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('2.1 explains that JavaScript is needed and shows no button that does nothing', async ({
        page,
    }) => {
        const created = await page.request.post('/secrets', {
            headers: FROM_OUR_PAGE,
            data: { ciphertext: 'A'.repeat(20024), iv: 'A'.repeat(16) },
        });
        const { id } = await created.json();
        await page.goto(`/s/${id}`);

        // Playwright's getByText skips everything inside <noscript>.
        await expect(page.locator('noscript p')).toHaveText(
            'Zet JavaScript aan om het geheim te bekijken.',
        );
        await expect(showButton(page)).toBeHidden();
    });
});
