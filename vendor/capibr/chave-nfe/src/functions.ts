import type { ValidationResult } from '@capibr/core';
import { ChaveNfe, type ChaveNfeInfo } from './chave-nfe.js';

/** `true` quando `value` é uma chave de acesso válida (com ou sem separadores). */
export function isValid(value: string): boolean {
    return new ChaveNfe(value).isValid();
}

/** Valida `value`; `meta` traz o estado (`uf`), o modelo (`type`) e `isAlphanumeric`. */
export function validate(value: string): ValidationResult {
    return new ChaveNfe(value).validate();
}

/** Agrupa os 44 caracteres em blocos de 4; qualquer outro valor volta sem separadores. */
export function format(value: string): string {
    return new ChaveNfe(value).format();
}

/** Remove os separadores (espaços, '.', '/' e '-') e põe as letras em maiúscula. */
export function strip(value: string): string {
    return new ChaveNfe(value).strip();
}

/** Gera uma chave de acesso válida do modelo dado (`55`, NF-e, por padrão). */
export function generate(model = '55', formatted = false, alphanumeric = false): string {
    return ChaveNfe.generate(model, formatted, alphanumeric);
}

/**
 * Os campos decodificados de uma chave válida (estado, data, emitente, modelo, série, número);
 * senão `null`.
 */
export function parse(value: string): ChaveNfeInfo | null {
    return new ChaveNfe(value).parse();
}
