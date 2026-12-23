import type { ValidationResult } from '@capibr/core';
import { Renavam } from './renavam.js';

/** True when `value` is a valid RENAVAM, with or without separators. */
export function isValid(value: string): boolean {
    return new Renavam(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Renavam(value).validate();
}

/** The RENAVAM has no mask: returns the digits of `value`. */
export function format(value: string): string {
    return new Renavam(value).format();
}

/** Removes everything that is not a digit. */
export function strip(value: string): string {
    return new Renavam(value).strip();
}

/**
 * Generates a valid RENAVAM (11 digits). `formatted` is accepted for the same signature
 * as the other documents; the RENAVAM has no mask, so the result is the same.
 */
export function generate(formatted?: boolean): string {
    return Renavam.generate(formatted);
}
