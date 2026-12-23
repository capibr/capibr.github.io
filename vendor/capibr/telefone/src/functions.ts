import type { ValidationResult } from '@capibr/core';
import { Telefone } from './telefone.js';
import type { TelefoneInfo, TelefoneType } from './types.js';

/** True when `value` is a valid Brazilian phone number, masked or not. */
export function isValid(value: string): boolean {
    return new Telefone(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Telefone(value).validate();
}

/** Kind, area code and state of a valid number, or `null` when it is not valid. */
export function info(value: string): TelefoneInfo | null {
    return new Telefone(value).info();
}

/**
 * National form: `(11) 2345-6789`, `(11) 98765-4321`, `0800 123 4567` (best-effort: a value
 * that fits no mask is returned stripped).
 */
export function format(value: string): string {
    return new Telefone(value).format();
}

/** E.164 form (`+5511987654321`) for numbers with an area code; others are returned stripped. */
export function formatE164(value: string): string {
    return new Telefone(value).formatE164();
}

/**
 * National form without separators: drops whitespace, dots, hyphens, parentheses, the
 * country code and the national prefix (with or without a carrier selection code).
 */
export function strip(value: string): string {
    return new Telefone(value).strip();
}

/** Generates a valid number of `type`, with `ddd` when it has an area code. */
export function generate(
    type: TelefoneType = 'mobile',
    ddd: string | number | null = null,
    formatted = false,
): string {
    return Telefone.generate(type, ddd, formatted);
}
