import type { ValidationResult } from '@capibr/core';
import { Ie } from './ie.js';
import type { StateInput } from './state.js';

/**
 * `true` quando `value` é uma IE válida de `state`, com ou sem máscara.
 *
 * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
 */
export function isValid(value: string, state: StateInput): boolean {
    return new Ie(value, state).isValid();
}

/**
 * Valida `value` como IE de `state` e devolve o resultado detalhado (valid, reason,
 * normalized, meta).
 *
 * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
 */
export function validate(value: string, state: StateInput): ValidationResult {
    return new Ie(value, state).validate();
}

/**
 * Devolve a IE sem separadores. Ainda não há máscara de IE, então dá o mesmo que
 * {@link strip}; o estado é conferido do mesmo jeito.
 *
 * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
 */
export function format(value: string, state: StateInput): string {
    return new Ie(value, state).format();
}

/**
 * Remove todo caractere que não é dígito. O estado não influi, por isso não é pedido.
 * Um valor que não é string (quem chama em JavaScript puro) dá `''`.
 */
export function strip(value: string): string {
    return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

/**
 * Gera uma IE válida de `state`, sem máscara.
 *
 * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
 */
export function generate(state: StateInput): string {
    return Ie.generate(state);
}
