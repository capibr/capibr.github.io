import type { ValidationResult } from '@capibr/core';
import { Rg } from './rg.js';
import type { RgInfo, RgOptions } from './types.js';

/** True when `value` is a valid RG (or CIN, with `cin: true`), masked or not. */
export function isValid(value: string, options: RgOptions = {}): boolean {
    return new Rg(value, options).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string, options: RgOptions = {}): ValidationResult {
    return new Rg(value, options).validate();
}

/** Kind, state and whether check digits were verified, or `null` when not valid. */
export function info(value: string, options: RgOptions = {}): RgInfo | null {
    return new Rg(value, options).info();
}

/** A CIN gets the CPF mask; an RG is returned without separators (there is no national mask). */
export function format(value: string, options: RgOptions = {}): string {
    return new Rg(value, options).format();
}

/** Removes the separators (a CIN keeps digits only; an RG keeps digits, letters and the rest). */
export function strip(value: string, options: RgOptions = {}): string {
    return new Rg(value, options).strip();
}

/** Generates a number for test data: a CPF with `cin: true`, otherwise 9 random digits. */
export function generate(
    options: { readonly cin?: boolean; readonly formatted?: boolean } = {},
): string {
    return Rg.generate(options);
}
