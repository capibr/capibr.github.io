import type { ValidationResult } from '@capibr/core';
import { Pis } from './pis.js';

/** `true` quando `value` é um PIS/PASEP/NIT válido, com ou sem máscara. */
export function isValid(value: string): boolean {
    return new Pis(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Pis(value).validate();
}

/** Aplica a máscara 000.00000.00-0 (melhor esforço: um valor que não cabe volta limpo). */
export function format(value: string): string {
    return new Pis(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new Pis(value).strip();
}

/** Gera um PIS/PASEP válido, com máscara quando `formatted` é `true`. */
export function generate(formatted = false): string {
    return Pis.generate(formatted);
}
