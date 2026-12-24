import type { ValidationResult } from '@capibr/core';
import { Cns } from './cns.js';

/** `true` quando `value` é um CNS válido, com ou sem máscara. */
export function isValid(value: string): boolean {
    return new Cns(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cns(value).validate();
}

/** Aplica a máscara 000 0000 0000 0000 (melhor esforço: um valor que não cabe volta limpo). */
export function format(value: string): string {
    return new Cns(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new Cns(value).strip();
}

/** Gera um CNS válido, com máscara quando `formatted` é `true`. */
export function generate(formatted = false): string {
    return Cns.generate(formatted);
}
