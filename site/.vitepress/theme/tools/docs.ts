// Logic behind the compact validator and generator cards on /ferramentas, for
// the packages that share the plain document shape (validate, format and
// generate, with no extra argument): cnh, renavam, placa, titulo-eleitor,
// certidao, pis, cns, cartao and cep. It runs each library from the vendored
// source (see tools/cpf.ts), so the cards show what the packages return.
import * as cartao from '@capibr/cartao';
import * as cep from '@capibr/cep';
import * as certidao from '@capibr/certidao';
import * as cnh from '@capibr/cnh';
import * as cns from '@capibr/cns';
import * as pis from '@capibr/pis';
import * as placa from '@capibr/placa';
import * as renavam from '@capibr/renavam';
import * as tituloEleitor from '@capibr/titulo-eleitor';
import type { CardBrand } from '@capibr/cartao';
import type { DocumentMeta, ValidationResult } from '@capibr/core';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';

export type DocId =
    'cnh' | 'renavam' | 'placa' | 'titulo-eleitor' | 'certidao' | 'pis' | 'cns' | 'cartao' | 'cep';

export interface DocOption {
    value: string;
    label: string;
}

/** What the generator of a card needs: a mask checkbox, a choice, both or neither. */
export interface GenerateOptions {
    formatted: boolean;
    /** The value picked in the card's choice (plate layout, card brand), if it has one. */
    choice: string;
}

export interface DocTool {
    id: DocId;
    /** Short name, as in the verdict ('CNH válida'). */
    label: string;
    /** Whether the verdict says 'válido' or 'válida'. */
    feminine: boolean;
    /** Label of the input field. */
    field: string;
    placeholder: string;
    /** True when the value is digits only, for the mobile keyboard. */
    numeric: boolean;
    /** Example inputs, taken from spec/<id>.json. */
    examples: readonly string[];
    /** Label of the generator's mask checkbox; absent when the document has no mask. */
    maskLabel?: string;
    /** A choice the generator takes, with its first option as the default. */
    choice?: { label: string; options: readonly DocOption[] };
    /** Text of the generator button. */
    generateLabel: string;
    /** A line under the generator, when the generated values need one. */
    generateNote?: string;
    /** Shows that line as a warning (the card numbers, which must never pass for real ones). */
    generateWarning?: boolean;
}

/** The groups of the tools page, in order, with the cards of each. */
export const DOC_GROUPS: readonly { title: string; ids: readonly DocId[] }[] = [
    { title: 'Documentos pessoais', ids: ['titulo-eleitor', 'certidao'] },
    { title: 'Veículos', ids: ['cnh', 'renavam', 'placa'] },
    { title: 'Saúde e trabalho', ids: ['pis', 'cns'] },
    { title: 'Pagamentos', ids: ['cartao'] },
    { title: 'Endereço', ids: ['cep'] },
];

export const PLATE_LAYOUTS: readonly DocOption[] = [
    { value: 'mercosul', label: 'Mercosul (ABC1D23)' },
    { value: 'old', label: 'Antiga (ABC-1234)' },
];

export const CARD_BRANDS: readonly { value: CardBrand; label: string }[] = [
    { value: 'visa', label: 'Visa' },
    { value: 'mastercard', label: 'Mastercard' },
    { value: 'amex', label: 'American Express' },
    { value: 'elo', label: 'Elo' },
    { value: 'hipercard', label: 'Hipercard' },
];

export const DOC_TOOLS: Readonly<Record<DocId, DocTool>> = {
    cnh: {
        id: 'cnh',
        label: 'CNH',
        feminine: true,
        field: 'Número de registro da CNH',
        placeholder: '00000000000',
        numeric: true,
        examples: ['225.227.915-08', '22522791509', '11111111111', '2252279150'],
        generateLabel: 'Gerar CNH',
    },
    renavam: {
        id: 'renavam',
        label: 'RENAVAM',
        feminine: false,
        field: 'RENAVAM',
        placeholder: '00000000000',
        numeric: true,
        examples: ['60390908553', '34.118.026-873', '60390908550', '390908553'],
        generateLabel: 'Gerar RENAVAM',
    },
    placa: {
        id: 'placa',
        label: 'Placa',
        feminine: true,
        field: 'Placa',
        placeholder: 'ABC1D23 ou ABC-1234',
        numeric: false,
        examples: ['BRA1A23', 'ABC-1234', 'BRA1AA3', 'BRA1A2'],
        maskLabel: 'Com hífen na antiga',
        choice: { label: 'Padrão', options: PLATE_LAYOUTS },
        generateLabel: 'Gerar placa',
    },
    'titulo-eleitor': {
        id: 'titulo-eleitor',
        label: 'Título',
        feminine: false,
        field: 'Título de eleitor',
        placeholder: '0000 0000 0000',
        numeric: true,
        examples: ['1234 5678 1295', '123456781294', '123456780094', '1111 1111 1111'],
        generateLabel: 'Gerar título',
    },
    certidao: {
        id: 'certidao',
        label: 'Matrícula',
        feminine: true,
        field: 'Matrícula da certidão (32 dígitos)',
        placeholder: '000000 00 00 0000 0 00000 000 0000000 00',
        numeric: true,
        examples: [
            '001883 01 55 1987 1 00018 050 0000566 65',
            '00188301551987400018050000056615',
            '00188301551987100018050000056600',
            '123',
        ],
        generateLabel: 'Gerar matrícula',
    },
    pis: {
        id: 'pis',
        label: 'PIS',
        feminine: false,
        field: 'PIS, PASEP, NIS ou NIT',
        placeholder: '000.00000.00-0',
        numeric: true,
        examples: ['329.95061.58-9', '329.95061.58-0', '111.11111.11-1', '3299506158'],
        maskLabel: 'Formatado (000.00000.00-0)',
        generateLabel: 'Gerar PIS',
    },
    cns: {
        id: 'cns',
        label: 'CNS',
        feminine: false,
        field: 'Cartão Nacional de Saúde',
        placeholder: '000 0000 0000 0000',
        numeric: true,
        examples: [
            '100 0000 0006 0018',
            '700 0000 0000 0005',
            '700000000000004',
            '300000000000000',
        ],
        maskLabel: 'Formatado (000 0000 0000 0000)',
        generateLabel: 'Gerar CNS',
        generateNote: 'O gerador cria cartões provisórios, que começam com 7, 8 ou 9.',
    },
    cartao: {
        id: 'cartao',
        label: 'Cartão',
        feminine: false,
        field: 'Número do cartão',
        placeholder: '0000 0000 0000 0000',
        numeric: true,
        examples: [
            '4111 1111 1111 1111',
            '6362970000457013',
            '3782 822463 10005',
            '4111111111111112',
        ],
        maskLabel: 'Agrupado como no cartão',
        choice: { label: 'Bandeira', options: CARD_BRANDS },
        generateLabel: 'Gerar número de teste',
        generateNote:
            'Só para testes: os números passam no Luhn e têm o começo da bandeira, mas não são cartões reais e nenhuma compra é aprovada com eles.',
        generateWarning: true,
    },
    cep: {
        id: 'cep',
        label: 'CEP',
        feminine: false,
        field: 'CEP',
        placeholder: '00000-000',
        numeric: true,
        examples: ['78000-000', '01310923', '78000-00', 'abcdefgh'],
        maskLabel: 'Formatado (00000-000)',
        generateLabel: 'Gerar CEP',
        generateNote: 'São 8 dígitos aleatórios: o CEP pode não existir nos Correios.',
    },
};

interface Library {
    validate(value: string): ValidationResult;
    format(value: string): string;
    generate(options: GenerateOptions): string;
}

const LIBRARIES: Readonly<Record<DocId, Library>> = {
    cnh: { validate: cnh.validate, format: cnh.format, generate: () => cnh.generate() },
    renavam: {
        validate: renavam.validate,
        format: renavam.format,
        generate: () => renavam.generate(),
    },
    placa: {
        validate: placa.validate,
        format: placa.format,
        generate: ({ formatted, choice }) => placa.generate(formatted, choice === 'old'),
    },
    'titulo-eleitor': {
        validate: tituloEleitor.validate,
        format: tituloEleitor.format,
        generate: () => tituloEleitor.generate(),
    },
    certidao: {
        validate: certidao.validate,
        format: certidao.format,
        generate: () => certidao.generate(),
    },
    pis: { validate: pis.validate, format: pis.format, generate: (o) => pis.generate(o.formatted) },
    cns: { validate: cns.validate, format: cns.format, generate: (o) => cns.generate(o.formatted) },
    cartao: {
        validate: cartao.validate,
        format: cartao.format,
        generate: ({ formatted, choice }) =>
            cartao.generate((choice || 'visa') as CardBrand, formatted),
    },
    cep: { validate: cep.validate, format: cep.format, generate: (o) => cep.generate(o.formatted) },
};

/**
 * The state codes of the título de eleitor (digits 9 and 10), from 01 to 28, as in
 * Resolução TSE nº 23.659/2021. The library only checks the range; the page names the state.
 */
export const TITULO_STATES: readonly string[] = [
    'SP',
    'MG',
    'RJ',
    'RS',
    'BA',
    'PR',
    'CE',
    'PE',
    'SC',
    'GO',
    'MA',
    'PB',
    'PA',
    'ES',
    'PI',
    'RN',
    'AL',
    'MT',
    'MS',
    'DF',
    'SE',
    'AM',
    'RO',
    'AC',
    'AP',
    'RR',
    'TO',
    'ZZ',
];

const CERTIDAO_TYPES: Readonly<Record<string, string>> = {
    birth: 'Nascimento',
    marriage: 'Casamento',
    death: 'Óbito',
    stillbirth: 'Natimorto',
    other: 'Demais atos (livro E)',
};

export interface Fact {
    label: string;
    value: string;
}

/** Short facts about a valid value, read from meta or from the number itself. */
function factsOf(id: DocId, normalized: string, meta: DocumentMeta | null): Fact[] {
    switch (id) {
        case 'placa':
            return [
                { label: 'padrão', value: meta?.pattern === 'old' ? 'Antigo (cinza)' : 'Mercosul' },
            ];
        case 'cns':
            return [
                {
                    label: 'tipo',
                    value: meta?.type === 'definitive' ? 'Definitivo' : 'Provisório',
                },
            ];
        case 'cartao': {
            const brand = CARD_BRANDS.find((b) => b.value === meta?.brand)?.label;
            return [{ label: 'bandeira', value: brand ?? 'Não identificada' }];
        }
        case 'certidao':
            return [
                {
                    label: 'certidão',
                    value: CERTIDAO_TYPES[meta?.type ?? ''] ?? 'Tipo de livro não identificado',
                },
                { label: 'ano do registro', value: normalized.slice(10, 14) },
            ];
        case 'titulo-eleitor': {
            const code = normalized.slice(8, 10);
            const uf = TITULO_STATES[Number(code) - 1];
            return [
                {
                    label: 'estado de emissão',
                    value: `${code} (${uf === 'ZZ' ? 'exterior' : uf})`,
                },
            ];
        }
        default:
            return [];
    }
}

export interface DocInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    meta: Record<string, unknown> | null;
    facts: Fact[];
}

export function inspectDoc(id: DocId, value: string): DocInspection {
    const lib = LIBRARIES[id];
    const result = lib.validate(value);

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason(id, result.reason),
        normalized: result.normalized,
        formatted: lib.format(value),
        meta: compactMeta(result.meta),
        facts: result.valid ? factsOf(id, result.normalized, result.meta) : [],
    };
}

/** Generates `count` values of `id` (clamped to 1..100) with the card's options. */
export function generateDocs(id: DocId, count: number, options: GenerateOptions): string[] {
    const lib = LIBRARIES[id];
    return many(count, () => lib.generate(options));
}

/** The options a card starts with: masked, and the first option of its choice. */
export function defaultOptions(id: DocId): GenerateOptions {
    const tool = DOC_TOOLS[id];
    return { formatted: true, choice: tool.choice?.options[0]?.value ?? '' };
}
