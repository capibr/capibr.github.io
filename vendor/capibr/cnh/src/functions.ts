import type { ValidationResult } from '@capibr/core';
import { Cnh } from './cnh.js';

/** True when `value` is a valid CNH registration number, with or without separators. */
export function isValid(value: string): boolean {
    return new Cnh(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cnh(value).validate();
}

/** The CNH has no mask: returns the digits of `value`. */
export function format(value: string): string {
    return new Cnh(value).format();
}

/** Removes everything that is not a digit. */
export function strip(value: string): string {
    return new Cnh(value).strip();
}

/** Generates a valid CNH registration number (11 digits, no mask). */
export function generate(): string {
    return Cnh.generate();
}
