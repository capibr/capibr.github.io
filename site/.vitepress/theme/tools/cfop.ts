// Lógica da consulta de CFOP de /ferramentas. Roda o @capibr/cfop a partir do código copiado em
// vendor, para a ferramenta mostrar o que o pacote devolve.
import { all, find, format, isValid, search, type CfopInfo } from '@capibr/cfop';

export { all, find, format, isValid, search };
export type { CfopInfo };

/** Exemplos de código e de busca, tirados do README e do spec/cfop.json. */
export const CFOP_EXAMPLES: readonly string[] = [
    '5102',
    '6.108',
    '5452',
    '5100',
    'combustiveis armazenagem',
    'devolução industrialização',
];

export const DIRECTION_LABELS: Readonly<Record<CfopInfo['direction'], string>> = {
    entry: 'Entrada',
    exit: 'Saída',
};

export const SCOPE_LABELS: Readonly<Record<CfopInfo['scope'], string>> = {
    state: 'dentro do estado',
    interstate: 'com outro estado',
    foreign: 'com o exterior',
};

/** Os indicadores booleanos da tabela, com a coluna da planilha e o que querem dizer. */
export const CFOP_FLAGS: readonly {
    key: keyof CfopInfo;
    column: string;
    label: string;
}[] = [
    { key: 'allowedInNfe', column: 'indNFe', label: 'aceito na NF-e' },
    { key: 'communication', column: 'indComunica', label: 'serviço de comunicação' },
    { key: 'transport', column: 'indTransp', label: 'serviço de transporte' },
    { key: 'goodsReturn', column: 'indDevol', label: 'devolução' },
    { key: 'shipmentReturn', column: 'indRetor', label: 'retorno' },
    { key: 'annulment', column: 'indAnula', label: 'anulação de valor' },
    { key: 'shipment', column: 'indRemes', label: 'remessa' },
    { key: 'fuel', column: 'indComb', label: 'combustível ou lubrificante' },
    {
        key: 'ibsCbsOnlyTaxpayer',
        column: 'indExcIBSCBS',
        label: 'contribuinte só do IBS e da CBS',
    },
];

/** Os indicadores ligados de uma entrada, na ordem das colunas da planilha. */
export function activeFlags(info: CfopInfo): { column: string; label: string }[] {
    return CFOP_FLAGS.filter((flag) => info[flag.key] === true).map(({ column, label }) => ({
        column,
        label,
    }));
}

/** 'Saída, dentro do estado', do primeiro dígito do código. */
export function describeOperation(info: CfopInfo): string {
    return `${DIRECTION_LABELS[info.direction]}, ${SCOPE_LABELS[info.scope]}`;
}

export interface CfopCodeLookup {
    kind: 'code';
    /** O código com o ponto, só pela forma. */
    formatted: string;
    /** A entrada da tabela, em vigor ou não, ou `null` quando o código não está nela. */
    info: CfopInfo | null;
    /** `isValid(code, date)`, ou `null` quando a data não serve. */
    valid: boolean | null;
}

export interface CfopSearchLookup {
    kind: 'search';
    /** Quantas entradas a busca achou. */
    total: number;
    /** As primeiras, em ordem de código. */
    results: CfopInfo[];
}

export type CfopLookup = CfopCodeLookup | CfopSearchLookup;

/**
 * Lê o que a pessoa digitou: um código (com ou sem o ponto) vai para `find()` e `isValid()` na
 * data, e qualquer outro texto para `search()`.
 */
export function lookupCfop(value: string, date: string, limit = 30): CfopLookup {
    const formatted = format(value);
    if (formatted !== null) {
        let valid: boolean | null;
        try {
            valid = isValid(value, date);
        } catch {
            valid = null;
        }
        return { kind: 'code', formatted, info: find(value), valid };
    }
    const found = search(value);
    return { kind: 'search', total: found.length, results: found.slice(0, limit) };
}
