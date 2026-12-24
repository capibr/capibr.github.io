/**
 * A regra de dígito verificador de cada banco suportado. Interno: as funções públicas de
 * `bank-account.ts` a leem.
 *
 * Cada regra abaixo vem de um documento publicado pelo próprio banco; veja no README os
 * documentos e as datas. Um banco só entra quando a regra dele está escrita num deles.
 */

/** O layout e os dígitos verificadores de um banco. @internal */
export interface BankRule {
    /**
     * Dígitos do número da conta, sem o verificador (números menores são completados com zeros).
     */
    readonly accountLength: number;
    /** A letra que o banco usa como dígito verificador, além dos dígitos de 0 a 9. */
    readonly letter: string | null;
    /**
     * Os dígitos verificadores aceitos de uma agência de 4 dígitos, ou `null` quando a agência do
     * banco não tem.
     */
    readonly branchDv: ((branch: string) => readonly string[]) | null;
    /**
     * Os dígitos verificadores aceitos de uma conta, dados a agência e a conta completada com
     * zeros.
     */
    readonly accountDv: (branch: string, account: string) => readonly string[];
}

/**
 * Módulo 11 do Banco do Brasil: pesos de 9 a 2 a partir do dígito mais à direita
 * (recomeçando em 9 depois do 2); o dígito verificador é o resto da soma por 11, e resto 10 é
 * `X`. Usado no prefixo da agência e na conta ("código do cedente").
 *
 * @internal
 */
export function mod11BancoDoBrasil(digits: string): string {
    let sum = 0;
    let weight = 9;
    for (let i = digits.length - 1; i >= 0; i--) {
        sum += Number(digits[i]) * weight;
        weight = weight === 2 ? 9 : weight - 1;
    }
    const rest = sum % 11;
    return rest === 10 ? 'X' : String(rest);
}

/**
 * Módulo 11 do Bradesco: pesos de 2 a 7 a partir do dígito mais à direita (recomeçando em 2
 * depois do 7); o dígito verificador é 11 menos o resto da soma por 11; resto 0 dá `0`, e
 * resto 1 dá `0` ou `P` (o manual permite os dois).
 *
 * @internal
 */
export function mod11Bradesco(digits: string): readonly string[] {
    let sum = 0;
    let weight = 2;
    for (let i = digits.length - 1; i >= 0; i--) {
        sum += Number(digits[i]) * weight;
        weight = weight === 7 ? 2 : weight + 1;
    }
    const rest = sum % 11;
    if (rest === 1) {
        return ['0', 'P'];
    }
    return [rest === 0 ? '0' : String(11 - rest)];
}

/**
 * Módulo 10 do Itaú: pesos 2 e 1 alternados a partir do dígito mais à direita, os algarismos
 * de cada produto são somados, e o dígito verificador é 10 menos o resto da soma por 10 (0
 * quando o resto é 0).
 *
 * @internal
 */
export function mod10Itau(digits: string): string {
    let sum = 0;
    let weight = 2;
    for (let i = digits.length - 1; i >= 0; i--) {
        const product = Number(digits[i]) * weight;
        sum += Math.floor(product / 10) + (product % 10);
        weight = 3 - weight;
    }
    return String((10 - (sum % 10)) % 10);
}

/** Os pesos do Santander para agência (4) + `00` + conta (8), em ordem. */
const SANTANDER_WEIGHTS = [9, 7, 3, 1, 0, 0, 9, 7, 1, 3, 1, 9, 7, 3];

/**
 * Dígito verificador da conta no Santander: agência, `00` e a conta de 8 dígitos
 * multiplicados por 9,7,3,1,0,0,9,7,1,3,1,9,7,3, guardando a unidade de cada produto; o
 * dígito verificador é 10 menos a unidade do total (0 quando ela é 0).
 *
 * @internal
 */
export function santander(branch: string, account: string): string {
    const digits = `${branch}00${account}`;
    let sum = 0;
    SANTANDER_WEIGHTS.forEach((weight, i) => {
        sum += (Number(digits[i]) * weight) % 10;
    });
    return String((10 - (sum % 10)) % 10);
}

/** Os bancos suportados, pelo código COMPE. @internal */
export const RULES: ReadonlyMap<string, BankRule> = new Map<string, BankRule>([
    [
        '001',
        {
            accountLength: 8,
            letter: 'X',
            branchDv: (branch) => [mod11BancoDoBrasil(branch)],
            accountDv: (_branch, account) => [mod11BancoDoBrasil(account)],
        },
    ],
    [
        '033',
        {
            accountLength: 8,
            letter: null,
            branchDv: null,
            accountDv: (branch, account) => [santander(branch, account)],
        },
    ],
    [
        '237',
        {
            accountLength: 7,
            letter: 'P',
            branchDv: (branch) => mod11Bradesco(branch),
            accountDv: (_branch, account) => mod11Bradesco(account),
        },
    ],
    [
        '341',
        {
            accountLength: 5,
            letter: null,
            branchDv: null,
            accountDv: (branch, account) => [mod10Itau(branch + account)],
        },
    ],
]);
