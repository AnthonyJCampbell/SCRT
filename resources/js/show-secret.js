import { startCopyButton } from './copy-button.js';
import { isSupported, unlock } from './crypto.js';

const KEY = /^[A-Za-z0-9_-]{43}$/;
const TIME_LIMIT = 10_000; // milliseconds

export function startShowSecret() {
    const intro = document.getElementById('intro');
    const showButton = document.getElementById('show');
    const error = document.getElementById('error');
    const result = document.getElementById('result');
    const heading = document.getElementById('secret-heading');
    const secretText = document.getElementById('secret-text');
    const blurButton = document.getElementById('blur');
    const viewsLeft = document.getElementById('views-left');
    const status = document.getElementById('status');

    let leaving; // Cancels the running request when the visitor leaves the page.

    checkLink();
    // Pasting another link to this secret in the same tab doesn't reload the page.
    window.addEventListener('hashchange', checkLink);

    showButton.addEventListener('click', async () => {
        // Not the "disabled" property, because that takes the keyboard focus away from the button.
        if (showButton.ariaDisabled === 'true') return;

        error.textContent = '';

        // Everything we can check comes first, because the server counts a view when it answers.
        if (!isSupported()) {
            error.textContent = error.dataset.unsupported;
            return;
        }

        const key = location.hash.slice(1);
        setBusy(true);
        leaving = new AbortController();
        let problem = 'failed';
        try {
            const response = await fetch(location.pathname, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                signal: AbortSignal.any([leaving.signal, AbortSignal.timeout(TIME_LIMIT)]),
            });
            if (response.status === 404) problem = 'unavailable';
            if (!response.ok) throw new Error(`The server answered with status ${response.status}`);
            const locked = await response.json();

            problem = 'damaged'; // From here on, only a wrong key can be the cause.
            const secret = await unlock(locked, key);
            leaving.signal.throwIfAborted();
            show(secret, locked.views_left);
        } catch {
            // After leaving, the message for the return is the right one.
            if (!leaving.signal.aborted) explain(problem);
        } finally {
            setBusy(false);
        }
    });

    startCopyButton(() => secretText.textContent);

    blurButton.addEventListener('click', () => setBlurred(!result.hasAttribute('data-blurred')));

    // Browsers keep a page in memory for the back button, and would keep the secret on it too.
    window.addEventListener('pagehide', () => {
        const waiting = showButton.ariaDisabled === 'true';
        if (result.hidden && !waiting) return;

        // The server may already have counted this view, so a cancelled request counts as wiped too.
        leaving.abort();
        wipe();
        // Only on return, because a screen reader doesn't announce a change on a page that isn't shown.
        window.addEventListener(
            'pageshow',
            () => {
                error.textContent = error.dataset.wiped;
                error.focus();
            },
            { once: true },
        );
    });

    // Shows the button when the link is complete, and otherwise says why there is none.
    function checkLink() {
        const complete = KEY.test(location.hash.slice(1));

        wipe();
        error.textContent = '';
        intro.hidden = !complete;
        if (!complete) explain(history.state?.shown ? 'wiped' : 'incomplete');
    }

    // Only after "failed" can another press help. After the others it can't, and may use up a view.
    function explain(problem) {
        error.textContent = error.dataset[problem];
        if (problem === 'failed') return;

        intro.hidden = true;
        error.focus();
    }

    function wipe() {
        secretText.textContent = '';
        result.hidden = true;
        status.textContent = '';
    }

    function setBlurred(blurred) {
        result.toggleAttribute('data-blurred', blurred);
        secretText.ariaHidden = String(blurred);
    }

    function show(secret, count) {
        setBlurred(false);
        secretText.textContent = secret;
        viewsLeft.textContent =
            count > 0 ? viewsLeft.dataset.some.replace(':count', count) : viewsLeft.dataset.none;
        result.hidden = false;
        intro.hidden = true;
        // Moving the focus tells a screen reader that the secret is there, without reading it out loud.
        heading.focus();
        // Takes the key out of the address bar and away from the back button. The browser's own list of
        // visited pages can still hold the full link, which works as long as there are views left.
        // The marker stays after a refresh, so that the page can say what happened to the secret.
        history.replaceState({ shown: true }, '', location.pathname);
    }

    function setBusy(busy) {
        showButton.ariaDisabled = String(busy);
        status.textContent = busy ? status.dataset.busy : '';
    }
}
