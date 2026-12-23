import type { ValidationResult } from '@capibr/core';
import { Boleto, type BoletoInfo, type BoletoType } from './boleto.js';

/** True when `value` is a valid boleto: a barcode (44 digits) or a typeable line (47 or 48). */
export function isValid(value: string): boolean {
    return new Boleto(value).isValid();
}

/** Validates `value` and returns the rich result; `meta.type` holds the boleto family. */
export function validate(value: string): ValidationResult {
    return new Boleto(value).validate();
}

/** Applies the mask of the typeable line (47 or 48 digits); a barcode is returned unmasked. */
export function format(value: string): string {
    return new Boleto(value).format();
}

/** Removes everything but the digits. */
export function strip(value: string): string {
    return new Boleto(value).strip();
}

/** Generates a valid boleto and returns its typeable line (bancário by default). */
export function generate(type: BoletoType = 'bancario', formatted = false): string {
    return Boleto.generate(type, formatted);
}

/** Decodes a valid boleto (type, barcode, line, bank, due date, amount, segment), else null. */
export function parse(value: string): BoletoInfo | null {
    return new Boleto(value).parse();
}

/** The 44-digit barcode of a valid boleto, else null. */
export function toBarcode(value: string): string | null {
    return new Boleto(value).toBarcode();
}

/** The typeable line (digits only) of a valid boleto, else null. */
export function toLinhaDigitavel(value: string): string | null {
    return new Boleto(value).toLinhaDigitavel();
}
