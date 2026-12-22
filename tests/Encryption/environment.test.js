import { expect, it } from 'vitest';

it('has the same encryption tools as the browser', () => {
    expect(globalThis.crypto.subtle).toBeDefined();
});
