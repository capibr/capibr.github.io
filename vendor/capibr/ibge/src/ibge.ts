import { normalizeUf } from '@capibr/core';
import {
    IMMEDIATE_REGIONS,
    INTERMEDIATE_REGIONS,
    MUNICIPALITIES,
    STATES,
    type ImmediateRegionRow,
    type MunicipalityRow,
    type StateRow,
} from './data.js';
import type { Municipality, StateInfo } from './types.js';

/** O que o trim() do PHP tira das pontas: espaço, tabulação, LF, CR, NUL e tabulação vertical. */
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

/** As letras acentuadas que a busca troca pela letra sem acento, na ordem de {@link PLAIN}. */
const ACCENTED = 'ÀÁÂÃÄÅàáâãäåÇçÈÉÊËèéêëÌÍÎÏìíîïÑñÒÓÔÕÖòóôõöÙÚÛÜùúûüÝýÿ';

/** A letra sem acento de cada letra de {@link ACCENTED}. */
const PLAIN = 'AAAAAAaaaaaaCcEEEEeeeeIIIIiiiiNnOOOOOoooooUUUUuuuuYyy';

const ACCENTED_LETTER = new RegExp(`[${ACCENTED}]`, 'g');

/** Os sinais diacríticos combinantes (U+0300 a U+036F), que a busca descarta. */
const COMBINING_MARK = /[\u0300-\u036f]/g;

const STATE_BY_CODE = new Map(STATES.map((row) => [row[0], row]));
const INTERMEDIATE_NAME = new Map(INTERMEDIATE_REGIONS.map(([code, name]) => [code, name]));
const IMMEDIATE_BY_CODE = new Map(IMMEDIATE_REGIONS.map((row) => [row[0], row]));
const MUNICIPALITY_BY_CODE = new Map(MUNICIPALITIES.map((row) => [row[0], row]));

/** O nome de cada município como a busca o compara, na ordem de `MUNICIPALITIES`. */
const FOLDED_NAMES = MUNICIPALITIES.map((row) => fold(row[1]));

/**
 * Lê um código ou uma sigla como foi digitado: uma string perde só o que o trim() do PHP tira das
 * pontas e um número vira a sua forma decimal (a de um número que não é inteiro tem ponto ou
 * expoente, e não é código). Qualquer outro valor vira `'NaN'`, que não é código nem sigla.
 */
function text(value: unknown): string {
    if (typeof value === 'string') {
        return trimEdges(value);
    }
    return String(typeof value === 'number' ? value : Number.NaN);
}

/** A linha da UF dada pelo código IBGE (`51`, `'51'`) ou pela sigla (`'MT'`, `' mt '`). */
function stateRow(codeOrUf: unknown): StateRow | undefined {
    const value = text(codeOrUf);
    const uf = normalizeUf(value);
    return STATES.find((row) => row[1] === uf || String(row[0]) === value);
}

/** Os sete dígitos ASCII de um código de município, ou `null` quando o valor não tem essa forma. */
function municipalityDigits(code: unknown): string | null {
    const value = text(code);
    return /^[0-9]{7}$/.test(value) ? value : null;
}

/** O código IBGE da UF de um código de município: os dois primeiros dígitos. */
function stateCodeOf(code: number): number {
    return Math.floor(code / 100000);
}

/**
 * O dígito verificador de um código de município, pela regra do IBGE: os seis primeiros dígitos
 * com pesos 1, 2, 1, 2, 1, 2; de um produto de dois dígitos somam-se os dígitos; o verificador é
 * o que falta para a soma chegar à dezena seguinte (0 quando ela já é uma dezena).
 */
function checkDigit(digits: string): number {
    let total = 0;
    for (let i = 0; i < 6; i++) {
        const product = Number(digits[i]) * (i % 2 === 0 ? 1 : 2);
        total += product > 9 ? product - 9 : product;
    }
    return (10 - (total % 10)) % 10;
}

function toState(row: StateRow): StateInfo {
    return { code: row[0], uf: row[1], name: row[2], region: row[3] };
}

function toMunicipality(row: MunicipalityRow): Municipality {
    const immediate = IMMEDIATE_BY_CODE.get(row[2]) as ImmediateRegionRow;
    const state = STATE_BY_CODE.get(stateCodeOf(row[0])) as StateRow;
    return {
        code: row[0],
        name: row[1],
        uf: state[1],
        intermediateRegionCode: immediate[2],
        intermediateRegionName: INTERMEDIATE_NAME.get(immediate[2]) as string,
        immediateRegionCode: immediate[0],
        immediateRegionName: immediate[1],
    };
}

/**
 * Prepara um nome para a busca: tira os sinais diacríticos combinantes, troca as letras
 * acentuadas pela letra sem acento, põe em minúscula só as letras ASCII e junta cada trecho de
 * caracteres que não são letra ASCII nem dígito num espaço, sem espaço nas pontas
 * (`"Alta Floresta D'Oeste"` vira `'alta floresta d oeste'`).
 */
function fold(value: string): string {
    return value
        .replace(COMBINING_MARK, '')
        .replace(ACCENTED_LETTER, (letter) => PLAIN.charAt(ACCENTED.indexOf(letter)))
        .replace(/[A-Z]/g, (letter) => letter.toLowerCase())
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/^ | $/g, '');
}

/**
 * A UF dada pelo código IBGE ou pela sigla, ou `null` quando não é uma das 27.
 *
 * @param codeOrUf O código como número (`51`) ou string (`'51'`), ou a sigla, lida pelo
 *     `normalizeUf()` do `@capibr/core` (`'MT'`, `' mt '`; `'M T'` não é UF). Só o que o trim()
 *     do PHP tira sai das pontas.
 */
export function findState(codeOrUf: string | number): StateInfo | null {
    const row = stateRow(codeOrUf);
    return row === undefined ? null : toState(row);
}

/** As 27 UFs, em ordem de código IBGE. */
export function states(): StateInfo[] {
    return STATES.map(toState);
}

/**
 * O município do código IBGE de sete dígitos, ou `null` quando o código não está na tabela.
 *
 * @param code O código como número (`5103403`) ou string (`'5103403'`); só o que o trim() do
 *     PHP tira sai das pontas.
 */
export function findMunicipality(code: string | number): Municipality | null {
    // Sem a forma de código, Number(null) dá 0, que não é código de nenhum município.
    const row = MUNICIPALITY_BY_CODE.get(Number(municipalityDigits(code)));
    return row === undefined ? null : toMunicipality(row);
}

/**
 * Os municípios em ordem de código IBGE: todos, ou só os de uma UF. Uma UF desconhecida dá `[]`.
 *
 * @param codeOrUf A UF, como em {@link findState}; sem ela (ou com `null`), todos os municípios.
 */
export function municipalities(codeOrUf?: string | number | null): Municipality[] {
    if (codeOrUf === undefined || codeOrUf === null) {
        return MUNICIPALITIES.map(toMunicipality);
    }
    const state = stateRow(codeOrUf);
    if (state === undefined) {
        return [];
    }
    return MUNICIPALITIES.filter((row) => stateCodeOf(row[0]) === state[0]).map(toMunicipality);
}

/**
 * Os municípios cujo nome contém `name`, sem diferença de acento, caixa ou pontuação (`'sao
 * paulo'` acha São Paulo; `'d oeste'` acha Alta Floresta D'Oeste). Primeiro o nome igual, depois
 * os que começam pelo texto, depois os que o contêm; em cada grupo, em ordem de código. Um texto
 * sem letra nem dígito dá `[]`.
 *
 * @param name O texto procurado.
 * @param codeOrUf Só os municípios desta UF, como em {@link findState}; uma UF desconhecida dá
 *     `[]`. Sem ela (ou com `null`), todas.
 */
export function searchMunicipalities(
    name: string,
    codeOrUf?: string | number | null,
): Municipality[] {
    if (typeof name !== 'string') {
        return [];
    }
    const query = fold(name);
    let state: number | null = null;
    if (codeOrUf !== undefined && codeOrUf !== null) {
        const row = stateRow(codeOrUf);
        if (row === undefined) {
            return [];
        }
        state = row[0];
    }
    if (query === '') {
        return [];
    }
    const groups: MunicipalityRow[][] = [[], [], []];
    MUNICIPALITIES.forEach((row, i) => {
        const folded = FOLDED_NAMES[i] as string;
        const at = folded.indexOf(query);
        if (at < 0 || (state !== null && stateCodeOf(row[0]) !== state)) {
            return;
        }
        const group = folded === query ? 0 : at === 0 ? 1 : 2;
        (groups[group] as MunicipalityRow[]).push(row);
    });
    return groups.flat().map(toMunicipality);
}

/**
 * `true` quando `code` é um código de município válido: sete dígitos, os dois primeiros de uma
 * das 27 UFs e o sétimo igual ao dígito verificador da regra do IBGE; ou um código da tabela,
 * que inclui os nove que o IBGE publicou com um dígito fora da regra (como 2201919, Bom
 * Princípio do Piauí). Um código válido pode ainda não estar na tabela: use
 * {@link findMunicipality} para saber se o município existe.
 *
 * @param code O código como número ou string, como em {@link findMunicipality}.
 */
export function isValidMunicipalityCode(code: string | number): boolean {
    const value = municipalityDigits(code);
    if (value === null) {
        return false;
    }
    if (MUNICIPALITY_BY_CODE.has(Number(value))) {
        return true;
    }
    return (
        STATE_BY_CODE.has(Number(value.slice(0, 2))) &&
        checkDigit(value) === Number(value.charAt(6))
    );
}
