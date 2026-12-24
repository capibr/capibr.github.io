import { normalizeUf } from '@capibr/core';
import { CODES } from './codes.js';
import type { DddInfo } from './types.js';

/**
 * Lê um DDD como foi digitado: um número, ou uma string com espaços em branco ASCII e
 * parênteses opcionais em volta (`' (11) '`) e um prefixo nacional `0` opcional na frente
 * (`'011'`). Devolve os dois dígitos, ou `null` quando o valor não tem forma de DDD.
 */
function normalize(ddd: unknown): string | null {
    if (typeof ddd === 'number') {
        return Number.isInteger(ddd) ? normalize(String(ddd)) : null;
    }
    if (typeof ddd !== 'string') {
        return null;
    }
    const value = ddd.replace(/[\t\n\v\f\r ()]/g, '');
    const match = /^0?(\d{2})$/.exec(value);
    return match === null ? null : (match[1] as string);
}

/** Copia uma entrada, para que quem chama não altere a tabela embutida. */
function copy(entry: DddInfo): DddInfo {
    return { ddd: entry.ddd, uf: entry.uf, ufs: [...entry.ufs], cities: [...entry.cities] };
}

/**
 * A entrada do código, ou `null` quando ele não é um Código Nacional em vigor.
 *
 * @param ddd O código como número (`11`) ou string (`'11'`, `'(11)'`, `'011'`).
 */
export function info(ddd: string | number): DddInfo | null {
    const code = normalize(ddd);
    const entry = CODES.find((c) => c.ddd === code);
    return entry === undefined ? null : copy(entry);
}

/** `true` quando `ddd` é um Código Nacional em vigor (`'11'`, `'(61)'`, `'011'`, `11`). */
export function isValid(ddd: string | number): boolean {
    return info(ddd) !== null;
}

/**
 * Os códigos usados num estado, em ordem crescente: todo código com algum município do estado
 * na tabela da Anatel (`byUf('GO')` inclui `'61'`). Um estado desconhecido dá `[]`.
 *
 * @param uf A sigla da UF, lida pelo `normalizeUf()` do `@capibr/core`: só os caracteres do
 *     trim() do PHP saem das pontas e só as letras ASCII mudam de caixa (`' sp '` é SP, `'S P'`
 *     não é estado).
 */
export function byUf(uf: string): string[] {
    if (typeof uf !== 'string') {
        return [];
    }
    const target = normalizeUf(uf);
    // Um estado desconhecido vira null, que não é a sigla de nenhum código: a lista sai vazia.
    return CODES.filter((c) => c.ufs.some((u) => u === target)).map((c) => c.ddd);
}

/** Todos os Códigos Nacionais em vigor, em ordem crescente do código. */
export function all(): DddInfo[] {
    return CODES.map(copy);
}
