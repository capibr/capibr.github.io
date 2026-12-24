import type { ValidationResult } from '@capibr/core';
import { PaymentCard, type CardBrand } from './payment-card.js';

/** `true` quando `value` tem de 8 a 19 dígitos e passa no Luhn, com ou sem separadores. */
export function isValid(value: string): boolean {
    return new PaymentCard(value).isValid();
}

/**
 * Valida `value` e devolve o resultado detalhado; `meta.brand` traz a bandeira, quando conhecida.
 */
export function validate(value: string): ValidationResult {
    return new PaymentCard(value).validate();
}

/**
 * Agrupa os dígitos como vêm impressos no cartão (4-6-5 no Amex, 4-6-4 no Diners, grupos de
 * quatro nos demais; melhor esforço: um valor com menos de 12 ou mais de 19 dígitos volta limpo).
 */
export function format(value: string): string {
    return new PaymentCard(value).format();
}

/** Remove todo caractere que não é dígito. */
export function strip(value: string): string {
    return new PaymentCard(value).strip();
}

/**
 * Gera um número de cartão de teste da bandeira `brand` (Visa por padrão), agrupado quando
 * `formatted` é `true`.
 */
export function generate(brand: CardBrand = 'visa', formatted = false): string {
    return PaymentCard.generate(brand, formatted);
}
