import { startCopyButton } from './copy-button.js';
import { isSupported, unlock } from './crypto.js';

const KEY = /^[A-Za-z0-9_-]{43}$/;
const TIME_LIMIT = 10_000; // milliseconds

export function startShowSecret() {
    const showButton = document.getElementById('show');
    const error = document.getElementById('error');
    const result = document.getElementById('result');
    const heading = document.getElementById('secret-heading');
    const secretText = document.getElementById('secret-text');
    const status = document.getElementById('status');

    showButton.addEventListener('click', async () => {
        // Not the "disabled" property, because that takes the keyboard focus away from the button.
        if (showButton.ariaDisabled === 'true') return;

        error.textContent = '';

        // Everything we can check comes first, because the server deletes the secret when it answers.
        if (!isSupported()) {
            error.textContent = error.dataset.unsupported;
            return;
        }

        // Read now and not earlier: pasting a corrected link in this tab doesn't reload the page.
        const key = location.hash.slice(1);
        if (!KEY.test(key)) {
            error.textContent = error.dataset.incomplete;
            return;
        }

        setBusy(true);
        let problem = 'failed';
        try {
            const response = await fetch(location.pathname, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                signal: AbortSignal.timeout(TIME_LIMIT),
            });
            if (response.status === 404) problem = 'unavailable';
            if (!response.ok) throw new Error(`The server answered with status ${response.status}`);
            const locked = await response.json();

            problem = 'damaged'; // From here on, only a wrong key can be the cause.
            show(await unlock(locked, key));
        } catch {
            error.textContent = error.dataset[problem];
        } finally {
            setBusy(false);
        }
    });

    startCopyButton(() => secretText.textContent);

    // Browsers keep a page in memory for the back button, and would keep the secret on it too.
    window.addEventListener('pagehide', () => {
        if (result.hidden) return;

        secretText.textContent = '';
        result.hidden = true;
        status.textContent = '';
        window.addEventListener(
            'pageshow',
            () => {
                error.textContent = error.dataset.wiped;
            },
            { once: true },
        );
    });

    function show(secret) {
        secretText.textContent = secret;
        result.hidden = false;
        showButton.hidden = true;
        // Moving the focus tells a screen reader that the secret is there, without reading it out loud.
        heading.focus();
        // Takes the key out of the address bar and the browser history.
        history.replaceState(null, '', location.pathname);
    }

    function setBusy(busy) {
        showButton.ariaDisabled = String(busy);
        status.textContent = busy ? status.dataset.busy : '';
    }
}
