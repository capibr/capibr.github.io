// Lógica da consulta de NCM de /ferramentas. Roda o @capibr/ncm a partir do código copiado em
// vendor, para a ferramenta mostrar o que o pacote devolve. A tabela tem cerca de 800 kB, então a
// página só baixa este módulo quando a ferramenta aparece na tela.
import {
    chapter,
    find,
    format,
    isValid,
    isValidOn,
    search,
    type NcmInfo,
    type NcmItem,
} from '@capibr/ncm';

export { chapter, find, format, isValid, isValidOn, search };
export type { NcmInfo, NcmItem };

/** O primeiro dia que o histórico embutido cobre: a entrada em vigor da NCM 2022. */
export const NCM_HISTORY_START = '2022-04-01';

/** Exemplos de código e de busca, tirados do README e do spec/ncm.json. */
export const NCM_EXAMPLES: readonly string[] = [
    '0101.21.00',
    '22030000',
    '0409.00.00',
    '0101',
    '0207.12.00',
    'cavalos',
    'café torrado',
];

/** O nome de cada nível pelo tamanho do código (só dígitos). */
const LEVEL_NAMES: Readonly<Record<number, string>> = {
    2: 'capítulo',
    4: 'posição',
    5: 'subposição',
    6: 'subposição',
    7: 'item',
    8: 'subitem',
};

/** O nível de um código da tabela: capítulo, posição, subposição, item ou subitem. */
export function levelOf(code: string): string {
    return LEVEL_NAMES[code.length] ?? '';
}

export interface NcmCodeLookup {
    kind: 'code';
    /** O código com os pontos da tabela, só pela forma. */
    formatted: string;
    /** O item de qualquer nível, com a hierarquia, ou `null` quando não está na tabela vigente. */
    info: NcmInfo | null;
    /** `isValid()`: um código de oito dígitos da tabela vigente. */
    valid: boolean;
    /** O capítulo do código, pela forma. */
    chapter: NcmItem | null;
    /** `true` quando o código tem os oito dígitos que vão na nota fiscal. */
    eightDigits: boolean;
}

export interface NcmSearchLookup {
    kind: 'search';
    /** Os códigos de oito dígitos achados, até o limite. */
    results: NcmInfo[];
    /** `true` quando havia mais resultados que o limite. */
    more: boolean;
}

export type NcmLookup = NcmCodeLookup | NcmSearchLookup;

/**
 * Lê o que a pessoa digitou: um código (só dígitos ou com os pontos da tabela) vai para `find()`,
 * e qualquer outro texto para `search()`.
 */
export function lookupNcm(value: string, limit = 25): NcmLookup {
    const formatted = format(value);
    if (formatted !== null) {
        const info = find(value);
        return {
            kind: 'code',
            formatted,
            info,
            valid: isValid(value),
            chapter: chapter(value),
            eightDigits: formatted.replace(/\./g, '').length === 8,
        };
    }
    // Um resultado a mais diz se a lista foi cortada.
    const found = search(value, limit + 1);
    return { kind: 'search', results: found.slice(0, limit), more: found.length > limit };
}

/** Em vigor na data, pelo isValidOn(), ou a mensagem quando a data não serve. */
export function inForceOn(
    code: string,
    date: string,
): { ok: true; value: boolean } | { ok: false; error: string } {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return { ok: false, error: 'Escolha uma data.' };
    }
    if (date < NCM_HISTORY_START) {
        return {
            ok: false,
            error: 'O histórico embutido começa em 01/04/2022, a entrada em vigor da NCM 2022.',
        };
    }
    try {
        return { ok: true, value: isValidOn(code, date) };
    } catch {
        return { ok: false, error: 'Essa data não existe no calendário.' };
    }
}
