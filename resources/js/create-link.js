import { lock } from './crypto.js';

const MAX_LENGTH = 5000;

export function startCreateLink() {
    const form = document.getElementById('create-link');
    const secretField = document.getElementById('secret');
    const createButton = document.getElementById('create');
    const error = document.getElementById('error');
    const result = document.getElementById('result');
    const linkField = document.getElementById('link');
    const copyButton = document.getElementById('copy');
    const copyStatus = document.getElementById('copy-status');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        // Not the "disabled" property, because that takes the keyboard focus away from the button.
        if (createButton.ariaDisabled === 'true') return;

        error.textContent = '';
        copyStatus.textContent = '';

        const secret = secretField.value;
        if (secret === '') {
            error.textContent = error.dataset.empty;
            return;
        }
        if (secret.length > MAX_LENGTH) {
            error.textContent = error.dataset.tooLong;
            return;
        }

        // Hide an earlier link, so nobody mistakes it for the link to this secret.
        result.hidden = true;
        createButton.ariaDisabled = 'true';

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
            createButton.ariaDisabled = 'false';
        }
    });

    copyButton.addEventListener('click', async () => {
        copyStatus.textContent = '';

        try {
            await navigator.clipboard.writeText(linkField.value);
            copyStatus.textContent = copyStatus.dataset.copied;
        } catch {
            copyStatus.textContent = copyStatus.dataset.failed;
        }
    });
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
    });
    if (!response.ok) throw new Error(`The server answered with status ${response.status}`);

    const { id } = await response.json();

    // A browser never sends the part after the # to a server.
    return `${location.origin}/s/${id}#${key}`;
}
