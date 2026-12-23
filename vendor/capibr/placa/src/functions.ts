import type { ValidationResult } from '@capibr/core';
import { Placa } from './placa.js';

/** True when `value` is a valid plate (Mercosul or old), with or without separators. */
export function isValid(value: string): boolean {
    return new Placa(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Placa(value).validate();
}

/**
 * Writes an old plate with its hyphen (ABC-1234); any other value, a Mercosul plate
 * included, is returned normalized.
 */
export function format(value: string): string {
    return new Placa(value).format();
}

/** Uppercases the letters and removes every character that is not A-Z or 0-9. */
export function strip(value: string): string {
    return new Placa(value).strip();
}

/**
 * Generates a valid plate: Mercosul (LLLNLNN) by default, old (LLLNNNN) when `old` is
 * true. `formatted` writes an old plate with its hyphen.
 */
export function generate(formatted = false, old = false): string {
    return Placa.generate(formatted, old);
}
