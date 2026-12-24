import { HISTORY, TABLE } from './table.js';

/** Uma linha da tabela embutida. @internal */
export interface Row {
    readonly code: string;
    readonly description: string;
    readonly startDate: string;
}

/** O início do histórico embutido: a entrada em vigor da NCM 2022. @internal */
export const HISTORY_START = '2022-04-01';

/** Os tamanhos de código dos níveis acima do subitem: capítulo, posição, subposições e item. */
const LEVELS = [2, 4, 5, 6, 7];

/** As linhas da tabela, em ordem de código. @internal */
export const ROWS: readonly Row[] = TABLE.split('\n').map((line) => {
    const [code, description, startDate] = line.split('\t') as [string, string, string?];
    return { code, description, startDate: startDate ?? HISTORY_START };
});

/** As linhas da tabela pelo código. @internal */
export const BY_CODE: ReadonlyMap<string, Row> = new Map(ROWS.map((row) => [row.code, row]));

/** Os períodos encerrados de cada código de oito dígitos: início e fim, `yyyy-mm-dd`. @internal */
export const PERIODS: ReadonlyMap<string, readonly (readonly [string, string])[]> = (() => {
    const periods = new Map<string, [string, string][]>();
    for (const line of HISTORY.split('\n')) {
        const [code, start, end] = line.split('\t') as [string, string, string];
        const list = periods.get(code) ?? [];
        list.push([start, end]);
        periods.set(code, list);
    }
    return periods;
})();

/** `true` quando `day` cai num dos períodos, com as duas pontas incluídas. @internal */
export function inPeriods(periods: readonly (readonly [string, string])[], day: string): boolean {
    return periods.some(([start, end]) => start <= day && day <= end);
}

/** As linhas acima de um código na tabela, do capítulo para baixo. @internal */
export function ancestors(code: string): Row[] {
    return LEVELS.filter((size) => size < code.length)
        .map((size) => BY_CODE.get(code.slice(0, size)))
        .filter((row) => row !== undefined);
}

/** As letras com acento que a busca lê sem o acento, e a letra minúscula de cada uma. */
const FOLD_FROM =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÁÂÃÄÅàáâãäåÇçÈÉÊËẼèéêëẽÌÍÎÏìíîïÑñÒÓÔÕÖòóôõöÙÚÛÜùúûüÝýÿ';
const FOLD_TO = 'abcdefghijklmnopqrstuvwxyzaaaaaaaaaaaacceeeeeeeeeeiiiiiiiinnoooooooooouuuuuuuuyyy';
const FOLD = new Map([...FOLD_FROM].map((letter, i) => [letter, FOLD_TO.charAt(i)]));

/**
 * O texto como a busca o compara: letras ASCII em minúsculas, as letras acentuadas do
 * português (e as do Latin-1) sem o acento e sem os acentos combinantes (U+0300 a U+036F);
 * o resto fica como está. @internal
 */
export function fold(text: string): string {
    let folded = '';
    for (const char of text) {
        const code = char.codePointAt(0) as number;
        if (code < 0x300 || code > 0x36f) {
            folded += FOLD.get(char) ?? char;
        }
    }
    return folded;
}

/** Os códigos de oito dígitos, cada um com o texto em que a busca procura. @internal */
export const LEAVES: readonly { readonly row: Row; readonly text: string }[] = ROWS.filter(
    (row) => row.code.length === 8,
).map((row) => ({
    row,
    // A busca lê a descrição do código e as dos itens acima dele, menos a do capítulo.
    text: fold(
        [...ancestors(row.code).filter((up) => up.code.length > 2), row]
            .map((r) => r.description)
            .join('\n'),
    ),
}));
