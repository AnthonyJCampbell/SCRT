import { startCopyButton } from './copy-button.js';
import { isSupported, lock } from './crypto.js';

const MAX_LENGTH = 5000;
const TIME_LIMIT = 10_000; // milliseconds

export function startCreateLink() {
    const create = document.getElementById('create-link');
    const form = create.querySelector('form');
    const secretField = document.getElementById('secret');
    const counter = document.getElementById('counter');
    const viewsField = document.getElementById('views');
    const createButton = document.getElementById('create');
    const error = document.getElementById('error');
    const result = document.getElementById('result');
    const heading = document.getElementById('result-heading');
    const linkText = document.getElementById('link');
    const limits = document.getElementById('limits');
    const status = document.getElementById('status');

    countCharacters();
    secretField.addEventListener('input', countCharacters);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        // Not the "disabled" property, because that takes the keyboard focus away from the button.
        if (createButton.ariaDisabled === 'true') return;

        error.textContent = '';
        secretField.ariaInvalid = 'false';
        viewsField.ariaInvalid = 'false';

        if (!isSupported()) {
            error.textContent = error.dataset.unsupported;
            return;
        }

        const secret = secretField.value;
        if (secret === '') return refuse(secretField, error.dataset.empty);
        if (secret.length > MAX_LENGTH) return refuse(secretField, error.dataset.tooLong);
        // The browser checks this with the attributes of the field.
        if (!viewsField.validity.valid) return refuse(viewsField, error.dataset.wrongNumber);

        setBusy(true);
        try {
            const views = Number(viewsField.value);
            const { link, expiresAt } = await createLink(secret, {
                expires_in: form.elements.expires_in.value,
                views,
            });
            const expiry = expiresAt
                ? limits.dataset.until.replace(':moment', formatMoment(expiresAt))
                : limits.dataset.never;
            linkText.textContent = link;
            limits.textContent = `${expiry} ${limits.dataset.views.replace(':count', views)}`;
            form.reset();
            countCharacters();
            create.hidden = true;
            result.hidden = false;
            // Moving the focus tells a screen reader that the link is there.
            heading.focus();
        } catch ({ cause }) {
            error.textContent = cause === 429 ? error.dataset.tooMany : error.dataset.failed;
        } finally {
            setBusy(false);
        }
    });

    // The second click of a double click may come after the link is there, and would hide it again.
    createButton.addEventListener('click', (event) => {
        if (event.detail > 1) event.preventDefault();
    });

    startCopyButton(() => linkText.textContent);

    document.getElementById('new').addEventListener('click', () => {
        removeLink();
        secretField.focus();
    });
    // Browsers keep a page in memory for the back button, and would keep the link on it too.
    window.addEventListener('pagehide', removeLink);

    function removeLink() {
        linkText.textContent = ''; // It holds the key.
        status.textContent = '';
        result.hidden = true;
        create.hidden = false;
    }

    // Counts the way the limit does. More can be typed, so that nothing gets cut off.
    function countCharacters() {
        const { length } = secretField.value;
        const write = (number) => number.toLocaleString(document.documentElement.lang);
        counter.textContent = `${write(length)} / ${write(MAX_LENGTH)}`;
        counter.toggleAttribute('data-over', length > MAX_LENGTH);
    }

    function refuse(field, message) {
        error.textContent = message;
        field.ariaInvalid = 'true';
        field.focus();
    }

    function setBusy(busy) {
        createButton.ariaDisabled = String(busy);
        secretField.readOnly = busy; // What is typed now would not be in the link.
        status.textContent = busy ? status.dataset.busy : '';
    }
}

// In the language of the page and the time zone of the visitor.
function formatMoment(moment) {
    const format = new Intl.DateTimeFormat(document.documentElement.lang, {
        dateStyle: 'long',
        timeStyle: 'short',
    });

    return format.format(new Date(moment));
}

async function createLink(secret, limits) {
    const { ciphertext, iv, key } = await lock(secret);

    // No CSRF token needed: Laravel accepts the Sec-Fetch-Site header, with which the browser itself
    // tells that the request comes from our own page.
    const response = await fetch('/secrets', {
        method: 'POST',
        // Without "Accept", Laravel answers a refusal with a redirect instead of an error.
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ciphertext, iv, ...limits }), // Never add the key here.
        signal: AbortSignal.timeout(TIME_LIMIT),
    });
    if (!response.ok) {
        throw new Error(`The server answered with status ${response.status}`, {
            cause: response.status,
        });
    }

    const { id, expires_at: expiresAt } = await response.json();

    // A browser never sends the part after the # to a server.
    return { link: `${location.origin}/s/${id}#${key}`, expiresAt };
}
