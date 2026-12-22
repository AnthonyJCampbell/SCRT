const ONE_YEAR = 365 * 24 * 60 * 60; // seconds

export function startLanguageSwitch() {
    document.getElementById('languages').addEventListener('click', ({ target }) => {
        // Nothing to do, and no cookie, for the language that is already on.
        if (target.ariaPressed !== 'false') return;

        const secure = location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `language=${target.value}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax${secure}`;
        // Keeps the part after the #, which holds the key of a secret.
        location.reload();
    });
}
