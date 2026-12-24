import type { ValidationResult } from '@capibr/core';
import { LicensePlate } from './license-plate.js';

/** `true` quando `value` é uma placa válida (Mercosul ou antiga), com ou sem separadores. */
export function isValid(value: string): boolean {
    return new LicensePlate(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new LicensePlate(value).validate();
}

/**
 * Escreve a placa antiga com o hífen (ABC-1234); qualquer outro valor, inclusive uma
 * placa Mercosul, volta normalizado.
 */
export function format(value: string): string {
    return new LicensePlate(value).format();
}

/** Põe as letras em maiúscula e remove todo caractere que não é A-Z nem 0-9. */
export function strip(value: string): string {
    return new LicensePlate(value).strip();
}

/**
 * Gera uma placa válida: Mercosul (LLLNLNN) por padrão, antiga (LLLNNNN) quando `old` é
 * `true`. `formatted` escreve a placa antiga com o hífen.
 */
export function generate(formatted = false, old = false): string {
    return LicensePlate.generate(formatted, old);
}
