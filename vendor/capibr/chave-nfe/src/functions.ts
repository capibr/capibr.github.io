import type { ValidationResult } from '@capibr/core';
import { ChaveNfe, type ChaveNfeInfo } from './chave-nfe.js';

/** True when `value` is a valid access key (with or without separators). */
export function isValid(value: string): boolean {
    return new ChaveNfe(value).isValid();
}

/** Validates `value`; `meta` carries the state (`uf`), the model (`type`) and `isAlphanumeric`. */
export function validate(value: string): ValidationResult {
    return new ChaveNfe(value).validate();
}

/** Groups the 44 characters in blocks of 4; anything else comes back without separators. */
export function format(value: string): string {
    return new ChaveNfe(value).format();
}

/** Removes the separators (spaces, '.', '/' and '-') and uppercases the letters. */
export function strip(value: string): string {
    return new ChaveNfe(value).strip();
}

/** Generates a valid access key of the given model (`55`, NF-e, by default). */
export function generate(model = '55', formatted = false, alphanumeric = false): string {
    return ChaveNfe.generate(model, formatted, alphanumeric);
}

/** The decoded fields of a valid key (state, date, issuer, model, series, number), else null. */
export function parse(value: string): ChaveNfeInfo | null {
    return new ChaveNfe(value).parse();
}
