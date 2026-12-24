/** As 26 siglas de estado e a do Distrito Federal, em ordem alfabética. */
export const UFS: readonly string[] = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
];

/**
 * O que o trim() do PHP remove das pontas: espaço, tabulação, quebra de linha, retorno de
 * carro, NUL e tabulação vertical.
 */
const TRIMMED: ReadonlySet<string> = new Set([' ', '\t', '\n', '\r', '\0', '\v']);

/**
 * Lê a sigla de um estado do jeito que todos os pacotes leem: apara das pontas só os seis
 * caracteres do trim() do PHP (não o espaço em branco Unicode que `String.prototype.trim()`
 * também remove), põe em maiúscula só as letras ASCII (como o strtoupper() do PHP) e exige
 * uma das 27 siglas de {@link UFS}. Nenhum outro caractere é removido, então `'S P'` não é
 * estado.
 *
 * @returns A sigla em maiúsculas, ou `null` quando o valor não indica um estado brasileiro.
 */
export function normalizeUf(value: string): string | null {
    let start = 0;
    let end = value.length;
    // charAt() fora da string devolve '', que não está no conjunto: os laços param sozinhos, e
    // um valor só de espaços termina com end abaixo de start, o que slice() lê como ''.
    while (TRIMMED.has(value.charAt(start))) {
        start++;
    }
    while (TRIMMED.has(value.charAt(end - 1))) {
        end--;
    }
    const code = value.slice(start, end).replace(/[a-z]/g, (letter) => letter.toUpperCase());
    return UFS.includes(code) ? code : null;
}
