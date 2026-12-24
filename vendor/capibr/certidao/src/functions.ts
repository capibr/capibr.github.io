import type { ValidationResult } from '@capibr/core';
import { Certidao } from './certidao.js';

/** `true` quando `value` é uma matrícula válida de 32 dígitos, com ou sem separadores. */
export function isValid(value: string): boolean {
    return new Certidao(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado; `meta.type` traz o tipo de certidão. */
export function validate(value: string): ValidationResult {
    return new Certidao(value).validate();
}

/** A matrícula não tem máscara canônica: devolve só os dígitos, como {@link strip}. */
export function format(value: string): string {
    return new Certidao(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new Certidao(value).strip();
}

/** Gera uma matrícula válida de 32 dígitos, para dados de teste. */
export function generate(): string {
    return Certidao.generate();
}
