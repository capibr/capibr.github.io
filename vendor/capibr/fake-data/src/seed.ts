/**
 * Sorteios com semente. Todo gerador dos pacotes da Capibr sorteia por meio do `randomInt()`
 * de `@capibr/core`, que lê `Math.random()`; no PHP o `Random::randomInt()` lê a fonte
 * definida por `Random::useSource()`. As duas são alimentadas aqui pela mesma sequência
 * Mulberry32, transformada em número do mesmo jeito, então uma semente dá os mesmos sorteios,
 * e os mesmos dados, em todas as linguagens.
 */

/** O maior inteiro que uma semente pode ser: acima dele, um número JavaScript perde dígitos. */
const MAX_SEED = Number.MAX_SAFE_INTEGER;

/** Multiplicação de 32 bits módulo 2^32, como número sem sinal. */
function mul32(a: number, b: number): number {
    return Math.imul(a, b) >>> 0;
}

/**
 * Mulberry32: devolve a função que produz o próximo número de 32 bits sem sinal da sequência
 * iniciada por `seed` (tomada módulo 2^32).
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

/** Confere se `seed` é um inteiro que todas as linguagens representam com exatidão. */
export function checkSeed(seed: unknown): number {
    if (!Number.isInteger(seed) || Math.abs(seed as number) > MAX_SEED) {
        throw new RangeError(
            `fake-data: the seed must be an integer from -${MAX_SEED} to ${MAX_SEED}`,
        );
    }
    return seed as number;
}

/**
 * Roda `fn` com todo sorteio dos geradores da Capibr tirado da sequência de `seed`, para que a
 * mesma semente dê os mesmos dados em todas as linguagens. `Math.random` é substituído
 * enquanto `fn` roda e restaurado depois, mesmo quando `fn` lança exceção; `fn` tem de ser
 * síncrona, já que a substituição acaba quando ela retorna.
 *
 * @throws {RangeError} Quando `seed` não é um inteiro dentro de ±(2^53 - 1).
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
