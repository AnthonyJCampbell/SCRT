import { describe, expect, it } from 'vitest';
import { lock, unlock } from '../../resources/js/crypto.js';

const BASE64URL = /^[A-Za-z0-9_-]+$/;
const bytes = (text) => Buffer.from(text, 'base64url');

/** Flips one bit in the data behind a base64url string. */
function tamper(text, position = 0) {
    const data = bytes(text);
    data[(position + data.length) % data.length] ^= 1;

    return data.toString('base64url');
}

describe('locking a secret', () => {
    it('1.7 gives a 256-bit key, a 96-bit IV and the locked text as base64url', async () => {
        const { ciphertext, iv, key } = await lock('hunter2');

        for (const value of [ciphertext, iv, key]) expect(value).toMatch(BASE64URL);
        expect(key).toHaveLength(43);
        expect(iv).toHaveLength(16);
        expect(bytes(ciphertext)).toHaveLength('hunter2'.length + 16);
    });

    it('1.7 gives a different key, IV and result every time, even for the same text', async () => {
        const results = await Promise.all(Array.from({ length: 100 }, () => lock('same text')));

        for (const part of ['key', 'iv', 'ciphertext']) {
            expect(new Set(results.map((result) => result[part])).size).toBe(100);
        }

        // Every byte of the key is random, not only a part of it.
        for (let position = 0; position < 32; position++) {
            const values = new Set(results.map(({ key }) => bytes(key)[position]));
            expect(values.size).toBeGreaterThan(30);
        }
    });

    it('1.7 uses standard AES-256-GCM, so the key really protects the text', async () => {
        const { ciphertext, iv, key } = await lock('hunter2');
        const imported = await crypto.subtle.importKey('raw', bytes(key), 'AES-GCM', false, [
            'decrypt',
        ]);

        const text = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: bytes(iv) },
            imported,
            bytes(ciphertext),
        );

        expect(new TextDecoder().decode(text)).toBe('hunter2');
    });

    it.each([
        ['1 character', 'a', 23],
        ['5,000 characters of 3 bytes', '€'.repeat(5000), 20022],
    ])('1.1 stays within what the server accepts for %s', async (_, text, length) => {
        const locked = await lock(text);

        expect(locked.ciphertext).toHaveLength(length);
        expect(await unlock(locked, locked.key)).toBe(text);
    });
});

describe('opening a secret', () => {
    it.each([
        ['line breaks', 'first\nsecond\r\nthird\n'],
        ['spaces and tabs around it', '   \tpass word\t   '],
        ['accents', 'één crème brûlée, ñ, ß'],
        ['emoji', 'key 🔑 family 👨‍👩‍👧 flag 🇳🇱'],
        ['HTML', '<script>alert("x")</script> &amp;'],
    ])('1.8 gives back exactly the same text with %s', async (_, text) => {
        const locked = await lock(text);

        expect(await unlock(locked, locked.key)).toBe(text);
    });

    it.each([
        ['the key of another secret', async (own, other) => [own, other.key]],
        ['a key with one bit changed', async (own) => [own, tamper(own.key)]],
        ['a key that is cut off', async (own) => [own, own.key.slice(0, 20)]],
        ['an empty key', async (own) => [own, '']],
        ['no key', async (own) => [own, undefined]],
        [
            'changed locked text',
            async (own) => [{ ...own, ciphertext: tamper(own.ciphertext) }, own.key],
        ],
        [
            'a changed check value at the end',
            async (own) => [{ ...own, ciphertext: tamper(own.ciphertext, -1) }, own.key],
        ],
        [
            'shortened locked text',
            async (own) => [{ ...own, ciphertext: own.ciphertext.slice(0, -4) }, own.key],
        ],
        ['a changed IV', async (own) => [{ ...own, iv: tamper(own.iv) }, own.key]],
    ])('1.8 gives an error, never wrong text, with %s', async (_, damage) => {
        const own = await lock('the right text');
        const [locked, key] = await damage(own, await lock('another text'));

        await expect(unlock(locked, key)).rejects.toThrow();
    });

    it('1.8 keeps an invisible character (BOM) at the start', async () => {
        const text = '\uFEFFhunter2';
        const locked = await lock(text);

        expect(await unlock(locked, locked.key)).toBe(text);
    });
});
