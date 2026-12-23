// Lógica da ferramenta "por extenso" de /ferramentas. Roda o @capibr/extenso a partir do código
// copiado em vendor, para a ferramenta mostrar o que o pacote devolve.
import { moeda, numero, ordinal } from '@capibr/extenso';

export { moeda, numero, ordinal };

export type ExtensoMode = 'numero' | 'moeda' | 'ordinal';

export interface ExtensoModeInfo {
    value: ExtensoMode;
    label: string;
    /** A chamada mostrada abaixo do resultado. */
    call: string;
    /** O que o campo aceita. */
    hint: string;
    placeholder: string;
    examples: readonly string[];
    /** Quais opções a função recebe. */
    feminino: boolean;
    quatorze: boolean;
}

export const EXTENSO_MODES: readonly ExtensoModeInfo[] = [
    {
        value: 'numero',
        label: 'Número',
        call: 'numero',
        hint: 'Um inteiro só com dígitos e um sinal de menos opcional, até 18 dígitos (999 quatrilhões). Sem pontos.',
        placeholder: '1200',
        examples: ['1200', '1409', '2000000', '-5', '999999999999999999'],
        feminino: true,
        quatorze: true,
    },
    {
        value: 'moeda',
        label: 'Valor em reais',
        call: 'moeda',
        hint: 'Um valor em reais com até duas casas decimais depois de vírgula ou ponto, sem separador de milhar e sem R$.',
        placeholder: '1458,46',
        examples: ['1458,46', '1000000', '1500000', '0,5', '1,01'],
        feminino: false,
        quatorze: true,
    },
    {
        value: 'ordinal',
        label: 'Ordinal',
        call: 'ordinal',
        hint: 'Um inteiro de 1 a 1.999, sem pontos.',
        placeholder: '21',
        examples: ['21', '324', '1089', '700'],
        feminino: true,
        quatorze: false,
    },
];

export interface ExtensoOptions {
    feminino: boolean;
    quatorze: boolean;
}

export type ExtensoOutcome = { ok: true; text: string } | { ok: false; error: string };

/**
 * O valor escrito por extenso pelo pacote, para o texto que a pessoa digitou (sem os espaços em
 * volta). Em moeda(), um texto é um valor em reais, como o pacote o lê.
 */
export function spell(mode: ExtensoMode, input: string, options: ExtensoOptions): ExtensoOutcome {
    const value = input.trim();
    const info = EXTENSO_MODES.find((m) => m.value === mode) ?? EXTENSO_MODES[0]!;
    if (value === '') return { ok: false, error: info.hint };
    try {
        switch (mode) {
            case 'moeda':
                return { ok: true, text: moeda(value, { quatorze: options.quatorze }) };
            case 'ordinal':
                return { ok: true, text: ordinal(value, { feminino: options.feminino }) };
            default:
                return {
                    ok: true,
                    text: numero(value, { feminino: options.feminino, quatorze: options.quatorze }),
                };
        }
    } catch {
        return { ok: false, error: `Fora do formato ou do intervalo. ${info.hint}` };
    }
}
