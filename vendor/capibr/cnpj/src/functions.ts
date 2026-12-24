import type { ValidationResult } from '@capibr/core';
import { Cnpj } from './cnpj.js';

/** `true` quando `value` é um CNPJ válido (numérico ou alfanumérico), com ou sem máscara. */
export function isValid(value: string): boolean {
    return new Cnpj(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cnpj(value).validate();
}

/** Aplica a máscara 00.000.000/0000-00 (melhor esforço: um valor que não cabe volta limpo). */
export function format(value: string): string {
    return new Cnpj(value).format();
}

/** Remove os separadores (espaço em branco, '.', '/', '-') e põe as letras em maiúscula. */
export function strip(value: string): string {
    return new Cnpj(value).strip();
}

/**
 * Gera um CNPJ válido, com máscara quando `formatted` é `true` e com letras nas 12
 * primeiras posições quando `alphanumeric` é `true`.
 */
export function generate(formatted = false, alphanumeric = false): string {
    return Cnpj.generate(formatted, alphanumeric);
}
