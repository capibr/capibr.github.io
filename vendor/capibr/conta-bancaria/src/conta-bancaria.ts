import { randomDigits, ReasonCode } from '@capibr/core';
import { RULES, type BankRule } from './rules.js';
import type {
    AgenciaConta,
    ContaBancariaField,
    ContaBancariaReason,
    ContaBancariaResult,
} from './types.js';

/** An agency or an account read as the bank lays it out: the number and its check digit. */
interface Field {
    readonly number: string;
    readonly dv: string | null;
}

/**
 * Reads a bank code as typed: a number, or a string of 1 to 3 digits with optional ASCII
 * whitespace around it (`' 1 '`, `'001'`). Returns the zero-padded three-digit code, or `null`
 * when the value is not shaped like one.
 */
function normalizeBank(bank: unknown): string | null {
    if (typeof bank === 'number') {
        return normalizeBank(String(bank));
    }
    if (typeof bank !== 'string') {
        return null;
    }
    const value = bank.replace(/[\t\n\v\f\r ]/g, '');
    return /^\d{1,3}$/.test(value) ? value.padStart(3, '0') : null;
}

/** The rule of a supported bank, or `undefined`. */
function ruleOf(bank: unknown): BankRule | undefined {
    // String(null) is 'null', which is no key.
    return RULES.get(String(normalizeBank(bank)));
}

/** The number of an agency or an account, zero-padded to `max` digits, with its check digit. */
function readNumber(
    number: string,
    dv: string | null,
    min: number,
    max: number,
): Field | ContaBancariaReason {
    if (/\D/.test(number)) {
        return ReasonCode.InvalidFormat;
    }
    if (number.length < min || number.length > max) {
        return ReasonCode.WrongLength;
    }
    return { number: number.padStart(max, '0'), dv };
}

/**
 * Splits a stripped agency or account into its number (zero-padded to `max` digits) and its
 * check digit, or gives the reason it cannot be read: `wrong_length` when it is empty or the
 * number has fewer than `min` or more than `max` digits, `invalid_format` when the number has
 * a character that is not a digit or the check digit is not one of `dvChars`.
 *
 * @param dvChars The characters the check digit may be, or `null` when the field has none.
 */
function readField(
    value: string,
    dvChars: string | null,
    min: number,
    max: number,
): Field | ContaBancariaReason {
    if (dvChars === null) {
        return readNumber(value, null, min, max);
    }
    // An empty value gives an empty check digit, which includes() accepts: the empty number
    // is then wrong_length.
    const dv = value.slice(-1);
    if (!dvChars.includes(dv)) {
        return ReasonCode.InvalidFormat;
    }
    return readNumber(value.slice(0, -1), dv, min, max);
}

/** The characters a check digit of the bank may be: the digits, and the bank's letter. */
function dvChars(rule: BankRule): string {
    return `0123456789${rule.letter ?? ''}`;
}

function readAgency(rule: BankRule, value: string): Field | ContaBancariaReason {
    return readField(value, rule.agencyDv === null ? null : dvChars(rule), 4, 4);
}

function readAccount(rule: BankRule, value: string): Field | ContaBancariaReason {
    return readField(value, dvChars(rule), 1, rule.accountLength);
}

function mask(field: Field): string {
    return field.dv === null ? field.number : `${field.number}-${field.dv}`;
}

/**
 * Drops ASCII whitespace, dots and hyphens and upper-cases ASCII letters (`'1234-x'` gives
 * `'1234X'`). Any other character is kept, so that validation reports it as invalid_format. A
 * value that is not a string (plain JavaScript callers) gives `''`.
 */
export function strip(value: string): string {
    if (typeof value !== 'string') {
        return '';
    }
    return value.replace(/[\t\n\v\f\r .-]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
}

/**
 * Validates an agency and an account of a bank, check digits included.
 *
 * The bank picks the rule (see {@link supportedBanks}); a bank whose rule this package does
 * not implement is `unsupported_bank`, never valid. The agency is checked first, then the
 * account, each for its format, its length and then its check digit; `field` says which one
 * the reason refers to.
 *
 * @param bank The COMPE code as a number (`1`) or a string (`'001'`).
 * @param agencia The agency, with its check digit when the bank's agency has one
 *   (`'1234-3'` at Banco do Brasil, `'1234'` at Itaú).
 * @param conta The account with its check digit (`'12345-6'`); leading zeros may be left out.
 */
export function validate(
    bank: string | number,
    agencia: string,
    conta: string,
): ContaBancariaResult {
    const ag = strip(agencia);
    const ct = strip(conta);
    const code = normalizeBank(bank);
    const result = (
        reason: ContaBancariaReason | null,
        field: ContaBancariaField | null,
    ): ContaBancariaResult => ({
        valid: reason === null,
        reason,
        field,
        bank: code,
        agencia: ag,
        conta: ct,
    });

    const rule = ruleOf(bank);
    if (rule === undefined) {
        return result('unsupported_bank', 'bank');
    }
    const agency = readAgency(rule, ag);
    if (typeof agency === 'string') {
        return result(agency, 'agencia');
    }
    const account = readAccount(rule, ct);
    if (typeof account === 'string') {
        return result(account, 'conta');
    }
    if (rule.agencyDv !== null && !rule.agencyDv(agency.number).includes(agency.dv as string)) {
        return result(ReasonCode.BadCheckDigit, 'agencia');
    }
    if (!rule.accountDv(agency.number, account.number).includes(account.dv as string)) {
        return result(ReasonCode.BadCheckDigit, 'conta');
    }
    return result(null, null);
}

/** True when the agency and the account of `bank` are valid, check digits included. */
export function isValid(bank: string | number, agencia: string, conta: string): boolean {
    return validate(bank, agencia, conta).valid;
}

/**
 * The agency and the account in the bank's layout: the number zero-padded to the bank's
 * length, then a hyphen and the check digit (`{ agencia: '1234-3', conta: '00012345-5' }`).
 * Best-effort, does not check the digits: a field that cannot be read, or both fields of a
 * bank that is not supported, are returned as {@link strip} gives them.
 */
export function format(bank: string | number, agencia: string, conta: string): AgenciaConta {
    const ag = strip(agencia);
    const ct = strip(conta);
    const rule = ruleOf(bank);
    if (rule === undefined) {
        return { agencia: ag, conta: ct };
    }
    const agency = readAgency(rule, ag);
    const account = readAccount(rule, ct);
    return {
        agencia: typeof agency === 'string' ? ag : mask(agency),
        conta: typeof account === 'string' ? ct : mask(account),
    };
}

/**
 * Generates a valid agency and account of a supported bank, for test data. A Bradesco check
 * digit that may be `0` or `P` is given as `0`.
 *
 * @param formatted When true, returns them as {@link format} gives them; otherwise unmasked.
 * @throws RangeError When the bank is not supported.
 */
export function generate(bank: string | number, formatted = false): AgenciaConta {
    const rule = ruleOf(bank);
    if (rule === undefined) {
        throw new RangeError(`conta-bancaria: unsupported bank ${JSON.stringify(bank)}`);
    }
    const agency = randomDigits(4);
    const account = randomDigits(rule.accountLength);
    const agencia = rule.agencyDv === null ? agency : agency + (rule.agencyDv(agency)[0] as string);
    const conta = account + (rule.accountDv(agency, account)[0] as string);
    return formatted ? format(bank, agencia, conta) : { agencia, conta };
}

/** The COMPE codes of the banks whose check digits this package checks, in ascending order. */
export function supportedBanks(): string[] {
    return [...RULES.keys()];
}

/** True when `bank` is one of {@link supportedBanks} (`1`, `'001'`, `' 341 '`). */
export function isSupported(bank: string | number): boolean {
    return ruleOf(bank) !== undefined;
}
