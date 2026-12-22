// Copies what getText() returns, and says in the status line of the page whether that worked.
export function startCopyButton(getText) {
    const status = document.getElementById('status');

    document.getElementById('copy').addEventListener('click', async () => {
        status.textContent = '';

        try {
            await navigator.clipboard.writeText(getText());
            status.textContent = status.dataset.copied;
        } catch {
            status.textContent = status.dataset.copyFailed;
        }
    });
}
