// Lógica da ferramenta "por extenso" de /ferramentas. Roda o @capibr/number-to-words a partir do
// código copiado em vendor, para a ferramenta mostrar o que o pacote devolve.
import { cardinal, currency, ordinal } from '@capibr/number-to-words';

export { cardinal, currency, ordinal };

export type SpellMode = 'cardinal' | 'currency' | 'ordinal';

export interface SpellModeInfo {
    value: SpellMode;
    label: string;
    /** A chamada mostrada abaixo do resultado. */
    call: string;
    /** O que o campo aceita. */
    hint: string;
    placeholder: string;
    examples: readonly string[];
    /** Quais opções a função recebe. */
    feminine: boolean;
    alternateFourteen: boolean;
}

export const SPELL_MODES: readonly SpellModeInfo[] = [
    {
        value: 'cardinal',
        label: 'Número',
        call: 'cardinal',
        hint: 'Um inteiro só com dígitos e um sinal de menos opcional, até 18 dígitos (999 quatrilhões). Sem pontos.',
        placeholder: '1200',
        examples: ['1200', '1409', '2000000', '-5', '999999999999999999'],
        feminine: true,
        alternateFourteen: true,
    },
    {
        value: 'currency',
        label: 'Valor em reais',
        call: 'currency',
        hint: 'Um valor em reais com até duas casas decimais depois de vírgula ou ponto, sem separador de milhar e sem R$.',
        placeholder: '1458,46',
        examples: ['1458,46', '1000000', '1500000', '0,5', '1,01'],
        feminine: false,
        alternateFourteen: true,
    },
    {
        value: 'ordinal',
        label: 'Ordinal',
        call: 'ordinal',
        hint: 'Um inteiro de 1 a 1.999, sem pontos.',
        placeholder: '21',
        examples: ['21', '324', '1089', '700'],
        feminine: true,
        alternateFourteen: false,
    },
];

export interface SpellOptions {
    feminine: boolean;
    alternateFourteen: boolean;
}

export type SpellOutcome = { ok: true; text: string } | { ok: false; error: string };

/**
 * O valor escrito por extenso pelo pacote, para o texto que a pessoa digitou (sem os espaços em
 * volta). Em currency(), um texto é um valor em reais, como o pacote o lê.
 */
export function spell(mode: SpellMode, input: string, options: SpellOptions): SpellOutcome {
    const value = input.trim();
    const info = SPELL_MODES.find((m) => m.value === mode) ?? SPELL_MODES[0]!;
    if (value === '') return { ok: false, error: info.hint };
    try {
        switch (mode) {
            case 'currency':
                return {
                    ok: true,
                    text: currency(value, { alternateFourteen: options.alternateFourteen }),
                };
            case 'ordinal':
                return { ok: true, text: ordinal(value, { feminine: options.feminine }) };
            default:
                return {
                    ok: true,
                    text: cardinal(value, {
                        feminine: options.feminine,
                        alternateFourteen: options.alternateFourteen,
                    }),
                };
        }
    } catch {
        return { ok: false, error: `Fora do formato ou do intervalo. ${info.hint}` };
    }
}
