import { CODES } from './codes.js';
import type { DddInfo } from './types.js';

/**
 * Reads a DDD as typed: a number, or a string with optional ASCII whitespace and
 * parentheses around it (`' (11) '`) and an optional leading national prefix `0`
 * (`'011'`). Returns the two digits, or `null` when the value is not shaped like a DDD.
 */
function normalize(ddd: unknown): string | null {
    if (typeof ddd === 'number') {
        return Number.isInteger(ddd) ? normalize(String(ddd)) : null;
    }
    if (typeof ddd !== 'string') {
        return null;
    }
    const value = ddd.replace(/[\t\n\v\f\r ()]/g, '');
    const match = /^0?(\d{2})$/.exec(value);
    return match === null ? null : (match[1] as string);
}

/** Copies an entry, so that callers cannot change the embedded table. */
function copy(entry: DddInfo): DddInfo {
    return { ddd: entry.ddd, uf: entry.uf, ufs: [...entry.ufs], cities: [...entry.cities] };
}

/**
 * The code's entry, or `null` when it is not a Código Nacional in force.
 *
 * @param ddd The code as a number (`11`) or a string (`'11'`, `'(11)'`, `'011'`).
 */
export function info(ddd: string | number): DddInfo | null {
    const code = normalize(ddd);
    const entry = CODES.find((c) => c.ddd === code);
    return entry === undefined ? null : copy(entry);
}

/** True when `ddd` is a Código Nacional in force (`'11'`, `'(61)'`, `'011'`, `11`). */
export function isValid(ddd: string | number): boolean {
    return info(ddd) !== null;
}

/**
 * The codes used in a state, in ascending order: every code with a municipality of the
 * state in Anatel's table (`byUf('GO')` includes `'61'`). An unknown state gives `[]`.
 *
 * @param uf The UF abbreviation in any case, ASCII whitespace around it allowed.
 */
export function byUf(uf: string): string[] {
    if (typeof uf !== 'string') {
        return [];
    }
    // ASCII-only uppercasing, as PHP's strtoupper() does ('ſ' must not turn into 'S').
    const target = uf.replace(/[\t\n\v\f\r ]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
    return CODES.filter((c) => c.ufs.includes(target)).map((c) => c.ddd);
}

/** Every Código Nacional in force, in ascending order of the code. */
export function all(): DddInfo[] {
    return CODES.map(copy);
}
