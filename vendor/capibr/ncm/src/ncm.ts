import {
    ancestors,
    BY_CODE,
    fold,
    HISTORY_START,
    inPeriods,
    LEAVES,
    PERIODS,
    type Row,
} from './data.js';
import type { NcmInfo, NcmItem } from './types.js';

/** Um código só em dígitos: 2 (capítulo) ou de 4 a 8 dígitos (posição a subitem). */
const DIGITS = /^(?:\d{2}|\d{4,8})$/;

/** Os caracteres que o trim() do PHP tira das pontas. */
const EDGES = new Set([' ', '\t', '\n', '\r', '\0', '\v']);

/** Tira das pontas os caracteres de {@link EDGES}, sem expressão regular, em tempo linear. */
function trimEdges(value: string): string {
    let start = 0;
    while (EDGES.has(value.charAt(start))) {
        start++;
    }
    let end = value.length;
    while (EDGES.has(value.charAt(end - 1))) {
        end--;
    }
    return value.slice(start, end);
}

/** Os espaços em branco ASCII que separam as palavras da busca. */
const SPACE = /[\t\n\v\f\r ]/;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** O código com os pontos da tabela: `0101`, `0101.2`, `0101.21`, `0101.21.1`, `0101.21.00`. */
function mask(digits: string): string {
    if (digits.length <= 4) {
        return digits;
    }
    const heading = `${digits.slice(0, 4)}.${digits.slice(4, 6)}`;
    return digits.length <= 6 ? heading : `${heading}.${digits.slice(6)}`;
}

/**
 * Lê um código como foi digitado: só dígitos (`'01012100'`) ou com os pontos da tabela
 * (`'0101.21.00'`), com os caracteres do trim() do PHP nas pontas. Devolve os dígitos, ou
 * `''` quando o valor não tem a forma de um código da NCM (`''` não é código da tabela).
 */
function normalize(value: unknown): string {
    if (typeof value !== 'string') {
        return '';
    }
    const text = trimEdges(value);
    const digits = text.replaceAll('.', '');
    if (!DIGITS.test(digits)) {
        return '';
    }
    return text === digits || text === mask(digits) ? digits : '';
}

function item(row: Row): NcmItem {
    return { code: row.code, formatted: mask(row.code), description: row.description };
}

function info(row: Row): NcmInfo {
    return { ...item(row), startDate: row.startDate, hierarchy: ancestors(row.code).map(item) };
}

/**
 * Lê uma data de uma string `yyyy-mm-dd` ou de um `Date` (com o ano, o mês e o dia locais) e
 * a devolve como `yyyy-mm-dd`. Uma data antes de 2022-04-01, o início do histórico embutido,
 * lança `RangeError`.
 */
function parseDate(value: unknown): string {
    let text: string;
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            throw new RangeError('Invalid Date.');
        }
        const pad = (n: number): string => String(n).padStart(2, '0');
        text = `${String(value.getFullYear()).padStart(4, '0')}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
    } else if (typeof value === 'string') {
        text = value;
    } else {
        throw new TypeError('Expected a yyyy-mm-dd string or a Date.');
    }
    const match = ISO_DATE.exec(text);
    if (match === null) {
        throw new RangeError(`Expected a date as yyyy-mm-dd, got ${JSON.stringify(text)}.`);
    }
    if (text < HISTORY_START) {
        throw new RangeError(`The history starts on ${HISTORY_START}, got ${text}.`);
    }
    // Um dia ou um mês fora do calendário passa para outro mês no Date.UTC.
    const month = Number(match[2]) - 1;
    const date = new Date(Date.UTC(Number(match[1]), month, Number(match[3])));
    if (date.getUTCMonth() !== month) {
        throw new RangeError(`${text} is not a calendar date.`);
    }
    return text;
}

/**
 * `true` quando `code` é um código de oito dígitos (subitem) da tabela vigente: o código que
 * vai na nota fiscal. Aceita só dígitos (`'01012100'`) ou os pontos da tabela
 * (`'0101.21.00'`).
 */
export function isValid(code: string): boolean {
    const digits = normalize(code);
    return digits.length === 8 && BY_CODE.has(digits);
}

/**
 * O item da tabela vigente, de qualquer nível (capítulo, posição, subposição, item ou
 * subitem), com a descrição, o início da vigência e os itens acima dele; `null` quando o código
 * não está na tabela.
 *
 * @param code Só dígitos (`'01012100'`, `'0101'`) ou com os pontos da tabela (`'0101.21.00'`,
 *     `'0101.2'`).
 */
export function find(code: string): NcmInfo | null {
    const row = BY_CODE.get(normalize(code));
    return row === undefined ? null : info(row);
}

/**
 * O código com os pontos da tabela (`'0101.21.00'`, `'0101.2'`), ou `null` quando o valor não
 * tem a forma de um código da NCM. Não consulta a tabela: formata também um código que não
 * existe.
 */
export function format(code: string): string | null {
    const digits = normalize(code);
    return digits === '' ? null : mask(digits);
}

/**
 * O capítulo (os dois primeiros dígitos) de um código com a forma de um código da NCM, ou
 * `null` quando a forma não é de código ou o capítulo não está na tabela (como `77`). Não
 * confere se o código inteiro existe.
 */
export function chapter(code: string): NcmItem | null {
    const row = BY_CODE.get(normalize(code).slice(0, 2));
    return row === undefined ? null : item(row);
}

/**
 * Os códigos de oito dígitos cuja descrição, somada às dos itens acima dele (menos a do
 * capítulo), contém todas as palavras de `text`, em ordem de código, até `limit` deles. A
 * comparação ignora a caixa e os acentos; as palavras são separadas por espaços em branco ASCII.
 * Um texto sem palavras dá `[]`.
 *
 * @param limit Quantos códigos devolver no máximo, um inteiro positivo (20 se omitido).
 */
export function search(text: string, limit = 20): NcmInfo[] {
    if (!Number.isInteger(limit) || limit < 1) {
        throw new RangeError(`The limit must be a positive integer, got ${String(limit)}.`);
    }
    if (typeof text !== 'string') {
        return [];
    }
    const words = fold(text)
        .split(SPACE)
        .filter((word) => word !== '');
    const found: NcmInfo[] = [];
    if (words.length === 0) {
        return found;
    }
    for (const leaf of LEAVES) {
        if (words.every((word) => leaf.text.includes(word))) {
            found.push(info(leaf.row));
            if (found.length === limit) {
                break;
            }
        }
    }
    return found;
}

/**
 * `true` quando `code` era um código de oito dígitos em vigor na data: pela tabela vigente (a
 * partir do início da vigência de cada código) ou pelo histórico, que começa em 2022-04-01.
 *
 * @param date Uma string `yyyy-mm-dd` ou um `Date` (lido com o ano, o mês e o dia locais). Uma
 *     data antes de 2022-04-01 lança `RangeError`, porque o histórico embutido não a cobre.
 */
export function isValidOn(code: string, date: string | Date): boolean {
    const day = parseDate(date);
    const digits = normalize(code);
    if (digits.length !== 8) {
        return false;
    }
    const row = BY_CODE.get(digits);
    if (row !== undefined && row.startDate <= day) {
        return true;
    }
    const periods = PERIODS.get(digits);
    return periods !== undefined && inPeriods(periods, day);
}
