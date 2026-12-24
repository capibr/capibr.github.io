import { referenceDate } from './dates.js';
import { fold } from './fold.js';
import { TABLE } from './table.js';
import type { CfopInfo } from './types.js';

/**
 * Um CFOP como pode ser digitado: o primeiro dígito (1, 2, 3, 5, 6 ou 7), um ponto opcional e
 * mais três dígitos ASCII, com espaços em branco ASCII opcionais nas pontas.
 */
const SHAPE = /^[\t\n\v\f\r ]*([1235-7])\.?([0-9]{3})[\t\n\v\f\r ]*$/;

/** O que separa os termos de uma busca: um espaço em branco ASCII (os termos vazios saem depois). */
const SPACE = /[\t\n\v\f\r ]/;

/** As entradas pelo código de quatro dígitos (`null`, o código sem forma, não acha nada). */
const BY_CODE: ReadonlyMap<string | null, CfopInfo> = new Map(
    TABLE.map((entry) => [entry.code, entry]),
);

/** O título e a descrição de cada entrada, já dobrados para a busca, na ordem da tabela. */
const HAYSTACKS = TABLE.map((entry) => fold(`${entry.title}\n${entry.description}`));

/** Lê um código digitado e devolve os quatro dígitos, ou `null` quando ele não tem a forma. */
function normalize(code: unknown): string | null {
    if (typeof code === 'number') {
        return Number.isInteger(code) ? normalize(String(code)) : null;
    }
    if (typeof code !== 'string') {
        return null;
    }
    const match = SHAPE.exec(code);
    return match === null ? null : `${match[1] as string}${match[2] as string}`;
}

/**
 * Verdadeiro quando a entrada está em vigor na data (`yyyy-mm-dd`): do início de vigência até o
 * fim de vigência, os dois dias incluídos; sem fim, vale de vez.
 *
 * @internal
 */
export function inForce(entry: Pick<CfopInfo, 'startDate' | 'endDate'>, date: string): boolean {
    return entry.startDate <= date && (entry.endDate === null || date <= entry.endDate);
}

/**
 * A entrada do código na Tabela de CFOP, em vigor ou não, ou `null` quando ele não está na
 * tabela.
 *
 * @param code O código como número (`5102`) ou string (`'5102'`, `'5.102'`, com espaços em
 *     branco ASCII opcionais nas pontas).
 */
export function find(code: string | number): CfopInfo | null {
    const entry = BY_CODE.get(normalize(code));
    return entry === undefined ? null : { ...entry };
}

/**
 * Verdadeiro quando o código está na Tabela de CFOP e em vigor na data: do início ao fim de
 * vigência, os dois dias incluídos.
 *
 * @param code O código, lido como em `find()`.
 * @param date A data de referência, `yyyy-mm-dd` ou um `Date` (lido com o ano, o mês e o dia
 *     locais); hoje, no fuso local, quando falta. Lança `RangeError` para uma data inválida e
 *     `TypeError` para outro tipo, mesmo quando o código não está na tabela.
 */
export function isValid(code: string | number, date?: string | Date): boolean {
    const day = referenceDate(date);
    const entry = find(code);
    return entry !== null && inForce(entry, day);
}

/**
 * O código com o ponto depois do primeiro dígito (`'5102'` dá `'5.102'`), ou `null` quando o valor
 * não tem a forma de um CFOP. Formata pela forma, esteja o código na tabela ou não.
 */
export function format(code: string | number): string | null {
    const key = normalize(code);
    return key === null ? null : `${key.charAt(0)}.${key.slice(1)}`;
}

/**
 * As entradas cujo título ou descrição contém todos os termos da busca, em ordem crescente de
 * código. Os termos são separados por espaços em branco ASCII; a comparação ignora acentos e
 * caixa (`'COMBUSTIVEIS armazenagem'` acha `'Entrada de combustíveis ou lubrificantes para
 * armazenagem.'`). Uma busca sem termos dá `[]`.
 */
export function search(text: string): CfopInfo[] {
    if (typeof text !== 'string') {
        return [];
    }
    const terms = fold(text)
        .split(SPACE)
        .filter((term) => term !== '');
    if (terms.length === 0) {
        return [];
    }
    return TABLE.filter((_, i) =>
        terms.every((term) => (HAYSTACKS[i] as string).includes(term)),
    ).map((entry) => ({ ...entry }));
}

/** Todas as entradas da Tabela de CFOP, em vigor ou não, em ordem crescente de código. */
export function all(): CfopInfo[] {
    return TABLE.map((entry) => ({ ...entry }));
}
