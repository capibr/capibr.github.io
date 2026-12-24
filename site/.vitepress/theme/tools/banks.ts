// Lógica da consulta de bancos de /ferramentas. Roda o @capibr/banks a partir do código copiado em
// vendor, para a ferramenta mostrar o que o pacote devolve.
import { all, findByCode, findByIspb, type Bank } from '@capibr/banks';
import { brDate } from './dates';

export { all, findByCode, findByIspb };
export type { Bank };

/** Por onde a ferramenta procura: o código de três dígitos ou o ISPB. */
export type BankLookupBy = 'code' | 'ispb';

/** Exemplos de cada busca, tirados do spec/banks.json; o último de cada um não acha ninguém. */
export const BANK_EXAMPLES: Readonly<Record<BankLookupBy, readonly string[]>> = {
    code: ['001', '341', ' 1 ', '260', '999'],
    ispb: ['60701190', '208', '00038121', '18236120', '99999999'],
};

export interface BankLookup {
    /** A chamada do pacote, como `findByCode('001')`. */
    call: string;
    bank: Bank | null;
}

/** O que o pacote devolve para o valor digitado, pelo código ou pelo ISPB. */
export function lookupBank(by: BankLookupBy, value: string): BankLookup {
    const fn = by === 'code' ? 'findByCode' : 'findByIspb';
    const bank = by === 'code' ? findByCode(value) : findByIspb(value);
    return { call: `${fn}(${JSON.stringify(value).replace(/^"|"$/g, "'")})`, bank };
}

export interface BankFact {
    label: string;
    value: string;
}

/** Os campos de um participante, em português, na ordem em que a ferramenta os mostra. */
export function bankFacts(bank: Bank): BankFact[] {
    return [
        { label: 'nome reduzido', value: bank.shortName },
        { label: 'nome extenso', value: bank.fullName },
        { label: 'código', value: bank.code ?? 'sem código de três dígitos' },
        { label: 'ISPB', value: bank.ispb },
        { label: 'na Compe', value: bank.compe ? 'Sim' : 'Não' },
        { label: 'acesso ao STR', value: bank.mainAccess },
        { label: 'início da operação', value: brDate(bank.startDate) },
    ];
}

/** Os participantes sem código de três dígitos (Selic, Bacen, CIP, CERC, CSD BR e B3). */
export function banksWithoutCode(): Bank[] {
    return all().filter((bank) => bank.code === null);
}

/** Um nome sem acento e em minúsculas, para o filtro por nome comparar. */
function plain(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Os participantes cujo nome reduzido ou extenso contém o texto, sem diferença de acento e caixa,
 * em ordem de código (os sem código no fim). O pacote não tem busca por nome: este filtro é da
 * página, sobre o que `all()` devolve.
 */
export function filterBanksByName(text: string, limit = 20): { total: number; banks: Bank[] } {
    const query = plain(text);
    if (query === '') return { total: 0, banks: [] };
    const found = all()
        .filter((bank) => plain(`${bank.shortName} ${bank.fullName}`).includes(query))
        .sort((a, b) => (a.code ?? '999z').localeCompare(b.code ?? '999z'));
    return { total: found.length, banks: found.slice(0, limit) };
}
