// Lógica da consulta de estados e municípios de /ferramentas. Roda o @capibr/ibge a partir do
// código copiado em vendor, para a ferramenta mostrar o que o pacote devolve.
import {
    findMunicipality,
    findState,
    isValidMunicipalityCode,
    municipalities,
    searchMunicipalities,
    states,
    type Municipality,
    type StateInfo,
} from '@capibr/ibge';

export {
    findMunicipality,
    findState,
    isValidMunicipalityCode,
    municipalities,
    searchMunicipalities,
    states,
};
export type { Municipality, StateInfo };

/**
 * Os nove municípios da tabela oficial cujo sétimo dígito foge da regra do verificador, como o
 * README do pacote e o spec/ibge.json os listam.
 */
export const CHECK_DIGIT_EXCEPTIONS: readonly number[] = [
    2201919, 2201988, 2202251, 2611533, 3117836, 3152131, 4305871, 5203939, 5203962,
];

/** Exemplos da busca por nome e da conferência de código, tirados do spec/ibge.json. */
export const SEARCH_EXAMPLES: readonly string[] = ['sao paulo', 'embu guacu', "d'oeste", 'cuiaba'];
export const CODE_EXAMPLES: readonly string[] = [
    '5103403',
    '5103404',
    '2201919',
    '5300108',
    '9903403',
    '510340',
];

/**
 * O dígito verificador de um código de município pela regra do IBGE (pesos 1, 2, 1, 2, 1, 2; de um
 * produto de dois dígitos somam-se os dígitos; o complemento para a dezena seguinte). O pacote não
 * o exporta: a ferramenta o calcula para dizer qual dígito era o esperado.
 */
export function expectedCheckDigit(firstSix: string): number {
    let total = 0;
    for (let i = 0; i < 6; i++) {
        const product = Number(firstSix[i]) * (i % 2 === 0 ? 1 : 2);
        total += product > 9 ? product - 9 : product;
    }
    return (10 - (total % 10)) % 10;
}

/** O resultado da conferência de um código de município. */
export type CodeVerdict =
    /** Está na tabela e segue a regra do dígito. */
    | 'found'
    /** Está na tabela, mas é um dos nove com o dígito fora da regra. */
    | 'exception'
    /** Tem a forma, a UF e o dígito certos, mas não está na tabela (município novo, por exemplo). */
    | 'unknown'
    /** Tem sete dígitos, mas o verificador não confere. */
    | 'bad_check_digit'
    /** Tem sete dígitos, mas os dois primeiros não são o código de uma UF. */
    | 'unknown_uf'
    /** Não tem a forma de código: sete dígitos ASCII. */
    | 'invalid_format';

export interface CodeCheck {
    verdict: CodeVerdict;
    /** O que `isValidMunicipalityCode()` devolve. */
    valid: boolean;
    /** O que `findMunicipality()` devolve. */
    municipality: Municipality | null;
    /** O dígito que a regra dá, quando o código tem sete dígitos. */
    expectedDigit: number | null;
}

/** Confere um código de município com o pacote e diz por que ele vale ou não vale. */
export function checkMunicipalityCode(value: string): CodeCheck {
    const valid = isValidMunicipalityCode(value);
    const municipality = findMunicipality(value);
    const digits = /^[ \t\n\r\0\v]*([0-9]{7})[ \t\n\r\0\v]*$/.exec(value)?.[1] ?? null;
    const expectedDigit = digits === null ? null : expectedCheckDigit(digits);
    let verdict: CodeVerdict;
    if (municipality !== null) {
        verdict = CHECK_DIGIT_EXCEPTIONS.includes(municipality.code) ? 'exception' : 'found';
    } else if (valid) {
        verdict = 'unknown';
    } else if (digits === null) {
        verdict = 'invalid_format';
    } else if (findState(digits.slice(0, 2)) === null) {
        verdict = 'unknown_uf';
    } else {
        verdict = 'bad_check_digit';
    }
    return { verdict, valid, municipality, expectedDigit };
}

export interface MunicipalitySearch {
    /** Quantos municípios a busca achou. */
    total: number;
    /** Os primeiros, na ordem do pacote: nome igual, começo do nome, o resto. */
    municipalities: Municipality[];
}

/** Os municípios cujo nome contém o texto, numa UF ou em todas, até `limit`. */
export function searchByName(name: string, uf: string, limit = 25): MunicipalitySearch {
    const found = searchMunicipalities(name, uf === '' ? null : uf);
    return { total: found.length, municipalities: found.slice(0, limit) };
}

export interface StateSummary {
    state: StateInfo;
    /** Quantos municípios a UF tem na tabela, por `municipalities(uf).length`. */
    count: number;
}

/** A UF escolhida, com quantos municípios ela tem. */
export function stateSummary(uf: string): StateSummary | null {
    const state = findState(uf);
    return state === null ? null : { state, count: municipalities(state.uf).length };
}
