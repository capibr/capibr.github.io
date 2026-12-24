import type { ValidationResult } from '@capibr/core';
import { Boleto, type BoletoInfo, type BoletoType } from './boleto.js';

/**
 * `true` quando `value` é um boleto válido: código de barras (44 dígitos) ou linha digitável (47 ou
 * 48).
 */
export function isValid(value: string): boolean {
    return new Boleto(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado; `meta.type` traz a família do boleto. */
export function validate(value: string): ValidationResult {
    return new Boleto(value).validate();
}

/** Aplica a máscara da linha digitável (47 ou 48 dígitos); o código de barras volta sem máscara. */
export function format(value: string): string {
    return new Boleto(value).format();
}

/** Remove tudo menos os dígitos. */
export function strip(value: string): string {
    return new Boleto(value).strip();
}

/** Gera um boleto válido e devolve a linha digitável (bancário por padrão). */
export function generate(type: BoletoType = 'bank', formatted = false): string {
    return Boleto.generate(type, formatted);
}

/**
 * Decodifica um boleto válido (tipo, código de barras, linha, banco, vencimento, valor, segmento);
 * senão `null`.
 */
export function parse(value: string): BoletoInfo | null {
    return new Boleto(value).parse();
}

/** O código de barras de 44 dígitos de um boleto válido; senão `null`. */
export function toBarcode(value: string): string | null {
    return new Boleto(value).toBarcode();
}

/** A linha digitável (só dígitos) de um boleto válido; senão `null`. */
export function toDigitableLine(value: string): string | null {
    return new Boleto(value).toDigitableLine();
}
