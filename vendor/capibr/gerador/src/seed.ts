/**
 * Seeded draws. Every generator of the Capibr packages draws through `randomInt()` of
 * `@capibr/core`, which reads `Math.random()`; the PHP `Random::randomInt()` reads the source
 * set by `Random::useSource()`. Both are fed here by the same Mulberry32 sequence, turned into
 * a number the same way, so one seed gives the same draws, and the same data, in both
 * languages.
 */

/** The largest integer a seed may be: beyond it, a JavaScript number loses digits. */
const MAX_SEED = Number.MAX_SAFE_INTEGER;

/** 32-bit multiplication modulo 2^32, as an unsigned number. */
function mul32(a: number, b: number): number {
    return Math.imul(a, b) >>> 0;
}

/**
 * Mulberry32: returns the function that yields the next unsigned 32-bit number of the
 * sequence started by `seed` (taken modulo 2^32).
 */
export function sequence(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = mul32(state ^ (state >>> 15), state | 1);
        t = ((t + mul32(t ^ (t >>> 7), t | 61)) ^ t) >>> 0;
        return (t ^ (t >>> 14)) >>> 0;
    };
}

/** Checks that `seed` is an integer that both languages hold exactly. */
export function checkSeed(seed: unknown): number {
    if (!Number.isInteger(seed) || Math.abs(seed as number) > MAX_SEED) {
        throw new RangeError(
            `gerador: the seed must be an integer from -${MAX_SEED} to ${MAX_SEED}`,
        );
    }
    return seed as number;
}

/**
 * Runs `fn` with every draw of the Capibr generators taken from the sequence of `seed`, so
 * that the same seed gives the same data, in TypeScript and in PHP. `Math.random` is
 * replaced while `fn` runs and restored afterwards, even when `fn` throws; `fn` must be
 * synchronous, since the replacement ends when it returns.
 *
 * @throws {RangeError} When `seed` is not an integer within ±(2^53 - 1).
 */
export function withSeed<T>(seed: number, fn: () => T): T {
    const next = sequence(checkSeed(seed));
    const original = Math.random;
    Math.random = () => next() / 4294967296;
    try {
        return fn();
    } finally {
        Math.random = original;
    }
}
