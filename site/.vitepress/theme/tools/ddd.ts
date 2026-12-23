// Lógica da consulta de DDD de /ferramentas. Roda o @capibr/ddd a partir do código copiado em
// vendor, para a ferramenta mostrar o que o pacote devolve.
import { all, byUf, info, isValid, type DddInfo } from '@capibr/ddd';
import { UF_NAMES } from './ufs';

export { all, byUf, info, isValid };

export interface DddLookup {
    /** O código como foi digitado é um código em vigor. */
    valid: boolean;
    info: DddInfo | null;
}

/** O que o pacote diz sobre o código que a pessoa digitou. */
export function lookupDdd(value: string): DddLookup {
    const found = info(value);
    return { valid: found !== null, info: found };
}

export interface DddGroup {
    uf: string;
    name: string;
    /** Os códigos do estado (DddInfo.uf), em ordem crescente. */
    codes: string[];
}

/** Os 67 códigos em vigor, agrupados pelo estado de cada um, com os estados em ordem alfabética. */
export function dddGroups(): DddGroup[] {
    const groups = new Map<string, string[]>();
    for (const entry of all()) {
        groups.set(entry.uf, [...(groups.get(entry.uf) ?? []), entry.ddd]);
    }
    return [...groups.keys()].sort().map((uf) => ({
        uf,
        name: UF_NAMES[uf] ?? uf,
        codes: groups.get(uf) ?? [],
    }));
}
