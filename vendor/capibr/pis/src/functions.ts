import type { ValidationResult } from '@capibr/core';
import { Pis } from './pis.js';

/** True when `value` is a valid PIS/PASEP/NIT, masked or not. */
export function isValid(value: string): boolean {
    return new Pis(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Pis(value).validate();
}

/** Applies the mask 000.00000.00-0 (best-effort: a value that does not fit is returned stripped). */
export function format(value: string): string {
    return new Pis(value).format();
}

/** Removes every character that is not a digit. */
export function strip(value: string): string {
    return new Pis(value).strip();
}

/** Generates a valid PIS/PASEP, masked when `formatted` is true. */
export function generate(formatted = false): string {
    return Pis.generate(formatted);
}
