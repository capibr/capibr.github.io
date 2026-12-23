import type { ValidationResult } from '@capibr/core';
import { Cartao, type CardBrand } from './cartao.js';

/** True when `value` has 8 to 19 digits and passes Luhn, with or without separators. */
export function isValid(value: string): boolean {
    return new Cartao(value).isValid();
}

/** Validates `value` and returns the rich result; `meta.brand` holds the brand, if known. */
export function validate(value: string): ValidationResult {
    return new Cartao(value).validate();
}

/**
 * Groups the digits as printed on the card (4-6-5 for Amex, 4-6-4 for Diners, groups of four
 * otherwise; best-effort: a value under 12 or over 19 digits is returned stripped).
 */
export function format(value: string): string {
    return new Cartao(value).format();
}

/** Removes every character that is not a digit. */
export function strip(value: string): string {
    return new Cartao(value).strip();
}

/** Generates a test card number of `brand` (Visa by default), grouped when `formatted` is true. */
export function generate(brand: CardBrand = 'visa', formatted = false): string {
    return Cartao.generate(brand, formatted);
}
