// Lógica das ferramentas de IE de /ferramentas, rodando o @capibr/ie a partir do código copiado em
// vendor (veja tools/cpf.ts).
import { format, generate, InvalidStateRuleException, strip, validate } from '@capibr/ie';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';

export interface IeState {
    /** Sigla da UF, como a biblioteca a devolve em meta.uf. */
    uf: string;
    /** Código do IBGE. */
    code: number;
    name: string;
    /** Quantidades de dígitos aceitas, como a regra diz (o teste rápido as confere). */
    lengths: readonly number[];
    /** Dígitos iniciais fixos, vazio quando não há. */
    prefix: string;
    /** Uma IE válida do estado, tirada do spec/ie.json. */
    example: string;
}

/** Os 27 estados em ordem alfabética da UF. */
export const IE_STATES: readonly IeState[] = [
    { uf: 'AC', code: 12, name: 'Acre', lengths: [13], prefix: '01', example: '01.004.823/001-12' },
    { uf: 'AL', code: 27, name: 'Alagoas', lengths: [9], prefix: '24', example: '24000004-8' },
    { uf: 'AM', code: 13, name: 'Amazonas', lengths: [9], prefix: '04', example: '041162765' },
    { uf: 'AP', code: 16, name: 'Amapá', lengths: [9], prefix: '03', example: '03.012.345-9' },
    { uf: 'BA', code: 29, name: 'Bahia', lengths: [8, 9], prefix: '', example: '123456-63' },
    { uf: 'CE', code: 23, name: 'Ceará', lengths: [9], prefix: '', example: '06000001-5' },
    {
        uf: 'DF',
        code: 53,
        name: 'Distrito Federal',
        lengths: [13],
        prefix: '07',
        example: '07.300001.001-09',
    },
    { uf: 'ES', code: 32, name: 'Espírito Santo', lengths: [9], prefix: '', example: '99999999-0' },
    { uf: 'GO', code: 52, name: 'Goiás', lengths: [9], prefix: '', example: '10.987.654-7' },
    { uf: 'MA', code: 21, name: 'Maranhão', lengths: [9], prefix: '12', example: '12000038-5' },
    {
        uf: 'MG',
        code: 31,
        name: 'Minas Gerais',
        lengths: [13],
        prefix: '',
        example: '062.307.904/0081',
    },
    {
        uf: 'MS',
        code: 50,
        name: 'Mato Grosso do Sul',
        lengths: [9],
        prefix: '28',
        example: '28.123.456-6',
    },
    { uf: 'MT', code: 51, name: 'Mato Grosso', lengths: [11], prefix: '', example: '0013000001-9' },
    { uf: 'PA', code: 15, name: 'Pará', lengths: [9], prefix: '15', example: '15-999999-5' },
    { uf: 'PB', code: 25, name: 'Paraíba', lengths: [9], prefix: '', example: '06000001-5' },
    { uf: 'PE', code: 26, name: 'Pernambuco', lengths: [9, 14], prefix: '', example: '0321418-40' },
    { uf: 'PI', code: 22, name: 'Piauí', lengths: [9], prefix: '', example: '01234567-9' },
    { uf: 'PR', code: 41, name: 'Paraná', lengths: [10], prefix: '', example: '123.45678-50' },
    {
        uf: 'RJ',
        code: 33,
        name: 'Rio de Janeiro',
        lengths: [8],
        prefix: '',
        example: '99.999.99-3',
    },
    {
        uf: 'RN',
        code: 24,
        name: 'Rio Grande do Norte',
        lengths: [9, 10],
        prefix: '20',
        example: '20.040.040-1',
    },
    { uf: 'RO', code: 11, name: 'Rondônia', lengths: [9, 14], prefix: '', example: '101.62521-3' },
    { uf: 'RR', code: 14, name: 'Roraima', lengths: [9], prefix: '', example: '24006628-1' },
    {
        uf: 'RS',
        code: 43,
        name: 'Rio Grande do Sul',
        lengths: [10],
        prefix: '',
        example: '224/3658792',
    },
    {
        uf: 'SC',
        code: 42,
        name: 'Santa Catarina',
        lengths: [9],
        prefix: '',
        example: '251.040.852',
    },
    { uf: 'SE', code: 28, name: 'Sergipe', lengths: [9], prefix: '', example: '27123456-3' },
    {
        uf: 'SP',
        code: 35,
        name: 'São Paulo',
        lengths: [12],
        prefix: '',
        example: '110.042.490.114',
    },
    {
        uf: 'TO',
        code: 17,
        name: 'Tocantins',
        lengths: [9, 11],
        prefix: '',
        example: '29.01.022783-6',
    },
];

/** O estado com esta sigla, se houver. */
export function ieState(uf: string): IeState | undefined {
    return IE_STATES.find((s) => s.uf === uf);
}

/** Uma linha sobre a regra do estado, por exemplo '9 dígitos, começando com 28'. */
export function describeRule(state: IeState): string {
    const lengths = state.lengths.join(' ou ');
    return state.prefix
        ? `${lengths} dígitos, começando com ${state.prefix}`
        : `${lengths} dígitos`;
}

export interface IeInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    stripped: string;
    /** meta.uf de uma IE válida, null quando inválida. */
    uf: string | null;
    meta: Record<string, unknown> | null;
}

/**
 * Valida `value` como IE de `state`. Um estado que não é UF não lança exceção aqui: a
 * InvalidStateRuleException da biblioteca vira o motivo unknown_uf, para a página mostrá-lo como
 * qualquer outro motivo.
 */
export function inspectIe(value: string, state: string | number): IeInspection {
    try {
        const result = validate(value, state);
        return {
            valid: result.valid,
            reason: result.reason,
            reasonText: explainReason('ie', result.reason),
            normalized: result.normalized,
            formatted: format(value, state),
            stripped: strip(value),
            uf: result.meta?.uf ?? null,
            meta: compactMeta(result.meta),
        };
    } catch (error) {
        if (!(error instanceof InvalidStateRuleException)) throw error;
        return {
            valid: false,
            reason: error.reason,
            reasonText: explainReason('ie', error.reason),
            normalized: error.normalized,
            formatted: strip(value),
            stripped: strip(value),
            uf: null,
            meta: null,
        };
    }
}

/** Gera `count` IEs válidas de `state` (entre 1 e 100), sem máscara. */
export function generateIes(count: number, state: string | number): string[] {
    return many(count, () => generate(state));
}
