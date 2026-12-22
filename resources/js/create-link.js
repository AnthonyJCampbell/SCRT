import { isSupported, lock } from './crypto.js';

const MAX_LENGTH = 5000;
const TIME_LIMIT = 10_000; // milliseconds

export function startCreateLink() {
    const form = document.getElementById('create-link');
    const secretField = document.getElementById('secret');
    const createButton = document.getElementById('create');
    const error = document.getElementById('error');
    const result = document.getElementById('result');
    const linkField = document.getElementById('link');
    const copyButton = document.getElementById('copy');
    const status = document.getElementById('status');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        // Not the "disabled" property, because that takes the keyboard focus away from the button.
        if (createButton.ariaDisabled === 'true') return;

        // Hide an earlier link, so nobody mistakes it for the link to this secret.
        result.hidden = true;
        status.textContent = '';
        error.textContent = '';
        secretField.ariaInvalid = 'false';

        if (!isSupported()) {
            error.textContent = error.dataset.unsupported;
            return;
        }

        const secret = secretField.value;
        if (secret === '') return refuseSecret(error.dataset.empty);
        if (secret.length > MAX_LENGTH) return refuseSecret(error.dataset.tooLong);

        setBusy(true);
        try {
            linkField.value = await createLink(secret);
            secretField.value = '';
            result.hidden = false;
            // Moving the focus makes a screen reader read the link out.
            linkField.focus();
            linkField.select();
        } catch {
            error.textContent = error.dataset.failed;
        } finally {
            setBusy(false);
        }
    });

    // The second click of a double click may come after the link is there, and would hide it again.
    createButton.addEventListener('click', (event) => {
        if (event.detail > 1) event.preventDefault();
    });

    copyButton.addEventListener('click', async () => {
        status.textContent = '';

        try {
            await navigator.clipboard.writeText(linkField.value);
            status.textContent = status.dataset.copied;
        } catch {
            status.textContent = status.dataset.copyFailed;
        }
    });

    function refuseSecret(message) {
        error.textContent = message;
        secretField.ariaInvalid = 'true';
        secretField.focus();
    }

    function setBusy(busy) {
        createButton.ariaDisabled = String(busy);
        secretField.readOnly = busy; // What is typed now would not be in the link.
        status.textContent = busy ? status.dataset.busy : '';
    }
}

async function createLink(secret) {
    const { ciphertext, iv, key } = await lock(secret);

    // No CSRF token needed: Laravel accepts the Sec-Fetch-Site header, with which the browser itself
    // tells that the request comes from our own page.
    const response = await fetch('/secrets', {
        method: 'POST',
        // Without "Accept", Laravel answers a refusal with a redirect instead of an error.
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ciphertext, iv }), // Never add the key here.
        signal: AbortSignal.timeout(TIME_LIMIT),
    });
    if (!response.ok) throw new Error(`The server answered with status ${response.status}`);

    const { id } = await response.json();

    // A browser never sends the part after the # to a server.
    return `${location.origin}/s/${id}#${key}`;
}
