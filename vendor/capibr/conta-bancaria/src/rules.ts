/**
 * The check-digit rule of each supported bank. Internal: the public functions in
 * `conta-bancaria.ts` read it.
 *
 * Every rule below comes from a document published by the bank itself; see the README for
 * the documents and their dates. A bank goes in only when its rule is written down there.
 */

/** One bank's layout and check digits. @internal */
export interface BankRule {
    /** Digits of the account number, without its check digit (shorter numbers are zero-padded). */
    readonly accountLength: number;
    /** The letter the bank uses as a check digit, besides the digits 0 to 9. */
    readonly letter: string | null;
    /** The accepted check digits of a 4-digit agency, or `null` when the bank's agency has none. */
    readonly agencyDv: ((agency: string) => readonly string[]) | null;
    /** The accepted check digits of an account, given the agency and the zero-padded account. */
    readonly accountDv: (agency: string, account: string) => readonly string[];
}

/**
 * Banco do Brasil's módulo 11: weights 9 down to 2 from the rightmost digit (starting over at
 * 9 after 2), the check digit is the remainder of the sum by 11, and a remainder of 10 is `X`.
 * Used for the agency prefix and the account ("código do cedente").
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
 * Bradesco's módulo 11: weights 2 to 7 from the rightmost digit (starting over at 2 after 7),
 * the check digit is 11 minus the remainder of the sum by 11; a remainder of 0 gives `0`, and
 * a remainder of 1 gives `0` or `P` (the manual allows both).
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
 * Itaú's módulo 10: weights 2 and 1 alternating from the rightmost digit, the digits of each
 * product are summed, and the check digit is 10 minus the remainder of the sum by 10 (0 when
 * the remainder is 0).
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

/** Santander's weights for agency (4) + `00` + account (8), in order. */
const SANTANDER_WEIGHTS = [9, 7, 3, 1, 0, 0, 9, 7, 1, 3, 1, 9, 7, 3];

/**
 * Santander's account check digit: agency, `00` and the 8-digit account multiplied by
 * 9,7,3,1,0,0,9,7,1,3,1,9,7,3, keeping the units of each product; the check digit is 10 minus
 * the units of the total (0 when they are 0).
 *
 * @internal
 */
export function santander(agency: string, account: string): string {
    const digits = `${agency}00${account}`;
    let sum = 0;
    SANTANDER_WEIGHTS.forEach((weight, i) => {
        sum += (Number(digits[i]) * weight) % 10;
    });
    return String((10 - (sum % 10)) % 10);
}

/** The supported banks, by COMPE code. @internal */
export const RULES: ReadonlyMap<string, BankRule> = new Map<string, BankRule>([
    [
        '001',
        {
            accountLength: 8,
            letter: 'X',
            agencyDv: (agency) => [mod11BancoDoBrasil(agency)],
            accountDv: (_agency, account) => [mod11BancoDoBrasil(account)],
        },
    ],
    [
        '033',
        {
            accountLength: 8,
            letter: null,
            agencyDv: null,
            accountDv: (agency, account) => [santander(agency, account)],
        },
    ],
    [
        '237',
        {
            accountLength: 7,
            letter: 'P',
            agencyDv: (agency) => mod11Bradesco(agency),
            accountDv: (_agency, account) => mod11Bradesco(account),
        },
    ],
    [
        '341',
        {
            accountLength: 5,
            letter: null,
            agencyDv: null,
            accountDv: (agency, account) => [mod10Itau(agency + account)],
        },
    ],
]);
