// Locks and opens a secret with AES-256-GCM, using only what is built into the browser.
// GCM also protects against changes: with a wrong key or altered data, unlock() gives an error.

// Base64url turns bytes into text that is safe in a link: only letters, digits, - and _.
const base64url = { alphabet: 'base64url', omitPadding: true };

// The size of a locked secret would give away how long the text is. So every text is first filled up to
// the same size: 2 bytes with its length, the text (5,000 characters of at most 3 bytes) and zeros.
const FILLED_SIZE = 2 + 15_000;

// toBase64 is the newest feature we need: Chrome and Edge 140, Firefox 133, Safari 18.2.
export function isSupported() {
    return Boolean(crypto.subtle && Uint8Array.prototype.toBase64);
}

export async function lock(text) {
    // A new key and IV every time. Using the same pair twice would break the encryption.
    const key = crypto.getRandomValues(new Uint8Array(32));
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const ciphertext = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        await importKey(key, 'encrypt'),
        fill(text),
    );

    return {
        ciphertext: new Uint8Array(ciphertext).toBase64(base64url),
        iv: iv.toBase64(base64url),
        key: key.toBase64(base64url),
    };
}

export async function unlock({ ciphertext, iv }, key) {
    const filled = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: Uint8Array.fromBase64(iv, base64url) },
        await importKey(Uint8Array.fromBase64(key, base64url), 'decrypt'),
        Uint8Array.fromBase64(ciphertext, base64url),
    );

    const length = new DataView(filled).getUint16(0);
    const text = new Uint8Array(filled, 2, length);

    // Without ignoreBOM, an invisible character at the start of some texts (a "BOM") would get lost.
    return new TextDecoder('utf-8', { ignoreBOM: true }).decode(text);
}

function fill(text) {
    const bytes = new TextEncoder().encode(text);
    const filled = new Uint8Array(FILLED_SIZE);
    new DataView(filled.buffer).setUint16(0, bytes.length);
    filled.set(bytes, 2);

    return filled;
}

function importKey(bytes, usage) {
    return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, [usage]);
}
