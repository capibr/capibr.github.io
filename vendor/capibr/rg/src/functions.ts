import type { ValidationResult } from '@capibr/core';
import { Rg } from './rg.js';
import type { RgInfo, RgOptions } from './types.js';

/** `true` quando `value` é um RG válido (ou CIN, com `cin: true`), com ou sem máscara. */
export function isValid(value: string, options: RgOptions = {}): boolean {
    return new Rg(value, options).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string, options: RgOptions = {}): ValidationResult {
    return new Rg(value, options).validate();
}

/** Tipo, estado e se os dígitos verificadores foram conferidos; `null` quando não é válido. */
export function info(value: string, options: RgOptions = {}): RgInfo | null {
    return new Rg(value, options).info();
}

/** A CIN recebe a máscara do CPF; o RG volta sem separadores (não há máscara nacional). */
export function format(value: string, options: RgOptions = {}): string {
    return new Rg(value, options).format();
}

/** Remove os separadores (a CIN fica só com dígitos; o RG mantém dígitos, letras e o resto). */
export function strip(value: string, options: RgOptions = {}): string {
    return new Rg(value, options).strip();
}

/** Gera um número para dados de teste: um CPF com `cin: true`; senão, 9 dígitos aleatórios. */
export function generate(
    options: { readonly cin?: boolean; readonly formatted?: boolean } = {},
): string {
    return Rg.generate(options);
}
