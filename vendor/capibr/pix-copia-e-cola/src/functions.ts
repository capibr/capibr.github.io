import type { ValidationResult } from '@capibr/core';
import type { PixKeyType } from '@capibr/pix';
import {
    PixCopiaECola,
    type PixCopiaEColaInfo,
    type PixCopiaEColaOptions,
} from './pix-copia-e-cola.js';

/** True when `value` is a valid PIX copia e cola (BR Code). */
export function isValid(value: string): boolean {
    return new PixCopiaECola(value).isValid();
}

/** Validates `value`; `meta.type` is `static` or `dynamic` and `meta.keyType` the key type. */
export function validate(value: string): ValidationResult {
    return new PixCopiaECola(value).validate();
}

/** The BR Code has no mask: returns the code without the surrounding whitespace. */
export function format(value: string): string {
    return new PixCopiaECola(value).format();
}

/** Removes the surrounding whitespace; the code itself is kept as typed. */
export function strip(value: string): string {
    return new PixCopiaECola(value).strip();
}

/** Generates a valid static BR Code with a generated key of the given type (EVP by default). */
export function generate(keyType: PixKeyType = 'evp'): string {
    return PixCopiaECola.generate(keyType);
}

/** The fields of a valid BR Code (key, amount, payee, txid and the others), else null. */
export function parse(value: string): PixCopiaEColaInfo | null {
    return new PixCopiaECola(value).parse();
}

/** Builds a static BR Code from its fields; throws a RangeError when a field does not fit. */
export function build(options: PixCopiaEColaOptions): string {
    return PixCopiaECola.build(options);
}
