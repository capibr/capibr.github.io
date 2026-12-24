import { normalizeUf } from '@capibr/core';

/**
 * Todos os estados brasileiros pelo código IBGE.
 *
 * A sigla da UF é a chave e o código IBGE é o valor. {@link Ie} aceita as duas formas e
 * devolve a sigla em `meta.uf`.
 */
export const StateEnum = {
    RO: 11,
    AC: 12,
    AM: 13,
    RR: 14,
    PA: 15,
    AP: 16,
    TO: 17,
    MA: 21,
    PI: 22,
    CE: 23,
    RN: 24,
    PB: 25,
    PE: 26,
    AL: 27,
    SE: 28,
    BA: 29,
    MG: 31,
    ES: 32,
    RJ: 33,
    SP: 35,
    PR: 41,
    SC: 42,
    RS: 43,
    MS: 50,
    MT: 51,
    GO: 52,
    DF: 53,
} as const;

/** Código IBGE de um estado brasileiro (por exemplo `35` para SP). */
export type StateCode = (typeof StateEnum)[keyof typeof StateEnum];

/** Sigla de duas letras de um estado brasileiro (por exemplo `'SP'`). */
export type StateUf = keyof typeof StateEnum;

/**
 * Um estado como {@link Ie} o aceita: o código IBGE (`35`, `StateEnum.SP`, `'35'`) ou a
 * sigla da UF em qualquer caixa (`'SP'`, `'sp'`, `' Sp '`).
 */
// `string & {}` mantém as sugestões do editor para as siglas e ainda aceita, em tempo de
// execução, entrada em minúsculas ou com espaços nas pontas.
export type StateInput = StateCode | StateUf | number | (string & {});

const UFS = Object.keys(StateEnum) as StateUf[];

/**
 * O que o trim() do PHP remove: espaço, tabulação, quebra de linha, retorno de carro, NUL e
 * tabulação vertical.
 */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);

/**
 * Apara `value` como o trim() do PHP: só os seis caracteres de {@link TRIMMED}, e não o
 * espaço em branco Unicode que o `String.prototype.trim()` também remove, para que todas
 * as linguagens leiam o mesmo estado e o mesmo produtor rural de São Paulo.
 *
 * @internal
 */
export function phpTrim(value: string): string {
    let start = 0;
    while (TRIMMED.has(value.charAt(start))) {
        start++;
    }
    let end = value.length;
    while (TRIMMED.has(value.charAt(end - 1))) {
        end--;
    }
    return value.slice(start, end);
}

/**
 * Converte um {@link StateInput} na sigla da UF, ou em `null` quando ele não indica
 * nenhum estado brasileiro.
 *
 * Um número é lido como código IBGE. Uma string é aparada como no trim() do PHP
 * ({@link phpTrim}); uma string de dígitos é lida como código IBGE (`'031'` é MG) e
 * qualquer outra como sigla, pelo `normalizeUf()` do `@capibr/core` (a regra de UF de todos
 * os pacotes). Qualquer outro valor (só em JavaScript puro) não indica estado.
 *
 * @internal
 */
export function resolveUf(state: StateInput): StateUf | null {
    let code: unknown = state;

    if (typeof state === 'string') {
        const value = phpTrim(state);
        if (!/^[0-9]+$/.test(value)) {
            // As 27 siglas de normalizeUf() são as chaves de StateEnum.
            return normalizeUf(state) as StateUf | null;
        }
        code = Number(value);
    }

    return UFS.find((uf) => StateEnum[uf] === code) ?? null;
}
