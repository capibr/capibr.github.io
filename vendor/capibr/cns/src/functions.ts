import type { ValidationResult } from '@capibr/core';
import { Cns } from './cns.js';

/** True when `value` is a valid CNS, masked or not. */
export function isValid(value: string): boolean {
    return new Cns(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cns(value).validate();
}

/** Applies the mask 000 0000 0000 0000 (best-effort: a value that does not fit is returned stripped). */
export function format(value: string): string {
    return new Cns(value).format();
}

/** Removes every character that is not a digit. */
export function strip(value: string): string {
    return new Cns(value).strip();
}

/** Generates a valid CNS, masked when `formatted` is true. */
export function generate(formatted = false): string {
    return Cns.generate(formatted);
}
