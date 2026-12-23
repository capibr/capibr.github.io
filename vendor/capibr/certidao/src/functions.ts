import type { ValidationResult } from '@capibr/core';
import { Certidao } from './certidao.js';

/** True when `value` is a valid 32-digit matrícula, with or without separators. */
export function isValid(value: string): boolean {
    return new Certidao(value).isValid();
}

/** Validates `value` and returns the rich result; `meta.type` holds the certificate kind. */
export function validate(value: string): ValidationResult {
    return new Certidao(value).validate();
}

/** The matrícula has no canonical mask: returns the digits only, like {@link strip}. */
export function format(value: string): string {
    return new Certidao(value).format();
}

/** Removes every character that is not a digit. */
export function strip(value: string): string {
    return new Certidao(value).strip();
}

/** Generates a valid 32-digit matrícula, for test data. */
export function generate(): string {
    return Certidao.generate();
}
