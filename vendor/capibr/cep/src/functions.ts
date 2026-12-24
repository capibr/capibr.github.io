import type { ValidationResult } from '@capibr/core';
import { Cep } from './cep.js';

/** `true` quando `value` é um CEP válido, com ou sem máscara. */
export function isValid(value: string): boolean {
    return new Cep(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cep(value).validate();
}

/** Aplica a máscara 00000-000 (melhor esforço: um valor que não cabe volta limpo). */
export function format(value: string): string {
    return new Cep(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new Cep(value).strip();
}

/** Gera um CEP válido, com máscara quando `formatted` é `true`. */
export function generate(formatted = false): string {
    return Cep.generate(formatted);
}
