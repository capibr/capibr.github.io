import type { ValidationResult } from '@capibr/core';
import { Cnh } from './cnh.js';

/** `true` quando `value` é um número de registro de CNH válido, com ou sem separadores. */
export function isValid(value: string): boolean {
    return new Cnh(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cnh(value).validate();
}

/** A CNH não tem máscara: devolve os dígitos de `value`. */
export function format(value: string): string {
    return new Cnh(value).format();
}

/** Remove tudo o que não é dígito. */
export function strip(value: string): string {
    return new Cnh(value).strip();
}

/** Gera um número de registro de CNH válido (11 dígitos, sem máscara). */
export function generate(): string {
    return Cnh.generate();
}
