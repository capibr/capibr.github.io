import type { ValidationResult } from '@capibr/core';
import { Cpf } from './cpf.js';

/** `true` quando `value` é um CPF válido, com ou sem máscara. */
export function isValid(value: string): boolean {
    return new Cpf(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cpf(value).validate();
}

/** Aplica a máscara 000.000.000-00 (melhor esforço: um valor que não cabe volta limpo). */
export function format(value: string): string {
    return new Cpf(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new Cpf(value).strip();
}

/** Gera um CPF válido, com máscara quando `formatted` é `true`. */
export function generate(formatted = false): string {
    return Cpf.generate(formatted);
}
