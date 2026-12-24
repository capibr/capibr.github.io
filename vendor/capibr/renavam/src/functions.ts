import type { ValidationResult } from '@capibr/core';
import { Renavam } from './renavam.js';

/** `true` quando `value` é um RENAVAM válido, com ou sem separadores. */
export function isValid(value: string): boolean {
    return new Renavam(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Renavam(value).validate();
}

/** O RENAVAM não tem máscara: devolve os dígitos de `value`. */
export function format(value: string): string {
    return new Renavam(value).format();
}

/** Remove tudo o que não é dígito. */
export function strip(value: string): string {
    return new Renavam(value).strip();
}

/**
 * Gera um RENAVAM válido (11 dígitos). `formatted` é aceito pela mesma assinatura do PHP;
 * o RENAVAM não tem máscara, então o resultado é o mesmo.
 */
export function generate(formatted?: boolean): string {
    return Renavam.generate(formatted);
}
