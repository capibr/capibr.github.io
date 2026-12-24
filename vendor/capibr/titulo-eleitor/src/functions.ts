import type { ValidationResult } from '@capibr/core';
import { TituloEleitor } from './titulo-eleitor.js';

/** `true` quando `value` é um título de eleitor válido, com ou sem separadores. */
export function isValid(value: string): boolean {
    return new TituloEleitor(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new TituloEleitor(value).validate();
}

/**
 * O título de eleitor não tem máscara canônica: devolve só os dígitos, como {@link strip}.
 * Existe para que todo pacote da Capibr tenha as mesmas funções.
 */
export function format(value: string): string {
    return new TituloEleitor(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new TituloEleitor(value).strip();
}

/** Gera um título de eleitor válido (`formatted` não muda nada: não há máscara). */
export function generate(formatted?: boolean): string {
    return TituloEleitor.generate(formatted);
}
