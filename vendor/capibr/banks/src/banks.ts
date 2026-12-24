import { BANKS } from './table.js';
import type { Bank } from './types.js';

/** Os participantes com código de três dígitos, pelo código. */
const BY_CODE = new Map(BANKS.map((bank) => [bank.code, bank]));

/** Todos os participantes, pelo ISPB. */
const BY_ISPB = new Map(BANKS.map((bank) => [bank.ispb, bank]));

/** Um código: de 1 a 3 dígitos ASCII, completados com zeros à esquerda. */
const CODE = /^\d{1,3}$/;

/** Um ISPB: de 1 a 8 dígitos ASCII, completados com zeros à esquerda. */
const ISPB = /^\d{1,8}$/;

/**
 * Lê um código ou ISPB como foi digitado: um número, ou uma string de dígitos com espaços em
 * branco ASCII opcionais (`' 1 '`, `'001'`). Devolve o valor completado com zeros à esquerda até
 * `length` dígitos, ou `null` quando ele não casa com `pattern`.
 */
function normalize(value: unknown, pattern: RegExp, length: number): string | null {
    if (typeof value === 'number') {
        return normalize(String(value), pattern, length);
    }
    if (typeof value !== 'string') {
        return null;
    }
    const match = pattern.exec(value.replace(/[\t\n\v\f\r ]/g, ''));
    return match === null ? null : match[0].padStart(length, '0');
}

/** Copia uma entrada, para que quem chama não altere a tabela embutida. */
function copy(entry: Bank | undefined): Bank | null {
    return entry === undefined ? null : { ...entry };
}

/**
 * O participante com o código de três dígitos, ou `null` quando o valor não tem forma de código
 * ou nenhum participante o tem. Um participante sem código (Selic, CIP, B3) só é achado pelo
 * ISPB.
 *
 * @param code O código como número (`1`) ou string (`'001'`, `' 341 '`).
 */
export function findByCode(code: string | number): Bank | null {
    const target = normalize(code, CODE, 3);
    // Os participantes sem código ficam na chave null do mapa: um valor sem forma de código
    // não pode cair nela.
    return target === null ? null : copy(BY_CODE.get(target));
}

/**
 * O participante com o ISPB, ou `null` quando o valor não tem forma de ISPB ou nenhum
 * participante o tem.
 *
 * @param ispb O ISPB como número (`60701190`) ou string de até 8 dígitos (`'00000000'`).
 */
export function findByIspb(ispb: string | number): Bank | null {
    // String(null) é 'null', que não é ISPB de ninguém.
    return copy(BY_ISPB.get(String(normalize(ispb, ISPB, 8))));
}

/** Todos os participantes da lista, em ordem crescente de ISPB. */
export function all(): Bank[] {
    return BANKS.map((bank) => ({ ...bank }));
}
