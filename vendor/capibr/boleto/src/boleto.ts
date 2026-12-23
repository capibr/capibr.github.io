import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** The two boleto families: bank collection (cobrança) and utility/tax collection (arrecadação). */
export type BoletoType = 'bancario' | 'arrecadacao';

/** Everything the number itself says about a valid boleto. */
export interface BoletoInfo {
    /** `bancario` (bank collection) or `arrecadacao` (utilities, taxes and other agreements). */
    readonly type: BoletoType;
    /** The 44-digit barcode. */
    readonly barcode: string;
    /** The typeable line, digits only: 47 digits (bancário) or 48 (arrecadação). */
    readonly linhaDigitavel: string;
    /** Bancário: the 3-digit bank code (barcode positions 1 to 3). Null for arrecadação. */
    readonly bankCode: string | null;
    /** Bancário: the currency code (position 4, 9 is the real). Null for arrecadação. */
    readonly currencyCode: string | null;
    /** Bancário: the due-date factor (positions 6 to 9). Null for arrecadação. */
    readonly dueFactor: number | null;
    /**
     * Bancário: the due date (YYYY-MM-DD) of the factor in the cycle that started on
     * 2025-02-22; null when the factor is below 1000 (0000 means no due date) and for
     * arrecadação.
     */
    readonly dueDate: string | null;
    /**
     * The amount in cents: positions 10 to 19 for bancário; positions 5 to 15 for
     * arrecadação when the value identifier is 6 or 8 (an amount in reais), else null.
     */
    readonly amountInCents: number | null;
    /** Arrecadação: the segment (position 2). Null for bancário. */
    readonly segment: number | null;
    /** Arrecadação: the segment name as FEBRABAN lists it. Null for bancário. */
    readonly segmentName: string | null;
    /** Arrecadação: the value identifier (position 3: 6, 7, 8 or 9). Null for bancário. */
    readonly valueIdentifier: number | null;
    /** Bancário: the free field of the bank (positions 20 to 44). Null for arrecadação. */
    readonly freeField: string | null;
}

/** FEBRABAN segment codes of arrecadação (position 2) and their names. */
const SEGMENTS: Readonly<Record<string, string>> = {
    '1': 'Prefeituras',
    '2': 'Saneamento',
    '3': 'Energia Elétrica e Gás',
    '4': 'Telecomunicações',
    '5': 'Órgãos Governamentais',
    '6': 'Carnes e Assemelhados ou demais',
    '7': 'Multas de trânsito',
    '9': 'Uso exclusivo do banco',
};

/** The segment codes FEBRABAN defines (0 and 8 are not defined). */
const SEGMENT_CODES = '12345679';

/** Value identifiers (position 3): 6 and 7 use module 10, 8 and 9 use module 11. */
const VALUE_IDENTIFIERS = '6789';

/** First digits the generator draws for a bank code: anything but 8, which marks arrecadação. */
const BANK_FIRST_DIGITS = '012345679';

/** Day 1000 of the due-date factor cycle that started on 2025-02-22, in UTC milliseconds. */
const FACTOR_BASE = Date.UTC(2025, 1, 22);
const DAY_MS = 86_400_000;

/**
 * Module 10 check digit: weights 2, 1, 2, 1, ... from the rightmost digit, the digits of
 * each product added up, and 10 minus the remainder of the sum by 10 (0 when it is 0).
 */
function mod10(digits: string): number {
    let sum = 0;
    for (let i = digits.length - 1, w = 2; i >= 0; i--, w = 3 - w) {
        const product = Number(digits[i]) * w;
        sum += product > 9 ? product - 9 : product;
    }
    const rest = sum % 10;
    return rest === 0 ? 0 : 10 - rest;
}

/** Weighted sum of module 11: weights 2, 3, ..., 9 from the rightmost digit, then 2 again. */
function sum11(digits: string): number {
    let sum = 0;
    for (let i = digits.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
        sum += Number(digits[i]) * w;
    }
    return sum % 11;
}

/** Arrecadação module 11: 11 minus the remainder, 0 when the remainder is 0 or 1. */
function mod11Arrecadacao(digits: string): number {
    const rest = sum11(digits);
    return rest < 2 ? 0 : 11 - rest;
}

/** Bancário module 11 (general check digit): 11 minus the remainder, 1 when that is 0, 10 or 11. */
function mod11Bancario(digits: string): number {
    const rest = sum11(digits);
    return rest < 2 ? 1 : 11 - rest;
}

/**
 * Validates, converts and decodes Brazilian boletos.
 *
 * Bancário (bank collection, Banco Central Carta-Circular 2.926): a 44-digit barcode or a
 * 47-digit typeable line (linha digitável), with three module 10 field check digits and a
 * module 11 general check digit. Arrecadação (FEBRABAN collection layout): a 44-digit barcode
 * starting with 8 or a 48-digit typeable line, with module 10 or 11 check digits chosen by
 * the value identifier.
 */
export class Boleto extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'boleto';
    }

    /**
     * Generates a valid boleto and returns its typeable line.
     *
     * @param type `bancario` (47 digits, the default) or `arrecadacao` (48 digits).
     * @param formatted When true, returns the line with its separators.
     * @throws {RangeError} When `type` is not one of the two {@link BoletoType} values.
     */
    static generate(type: BoletoType = 'bancario', formatted = false): string {
        let barcode: string;
        if (type === 'bancario') {
            const bank = BANK_FIRST_DIGITS[randomInt(0, BANK_FIRST_DIGITS.length - 1)] as string;
            const rest = randomDigits(3, bank) + '9';
            const tail = String(randomInt(1000, 9999)) + randomDigits(35);
            barcode = rest + mod11Bancario(rest + tail) + tail;
        } else if (type === 'arrecadacao') {
            const head =
                '8' +
                SEGMENT_CODES[randomInt(0, SEGMENT_CODES.length - 1)] +
                VALUE_IDENTIFIERS[randomInt(0, VALUE_IDENTIFIERS.length - 1)];
            const tail = randomDigits(40);
            barcode = head + Boleto.arrecadacaoCheckDigit(head + tail) + tail;
        } else {
            throw new RangeError(`Unknown boleto type: ${String(type)}`);
        }
        const line = Boleto.lineOf(barcode);
        return formatted ? new Boleto(line).format() : line;
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);
        const length = value.length;

        if (length !== 44 && length !== 47 && length !== 48) {
            return ReasonCode.WrongLength;
        }
        if (Boleto.typeOf(value) === 'arrecadacao') {
            // A typeable line of 47 digits is bancário only, and a bank code never takes the
            // 8 that identifies arrecadação, so such a line cannot convert to a barcode.
            if (
                length === 47 ||
                value[0] !== '8' ||
                !SEGMENT_CODES.includes(value[1] as string) ||
                !VALUE_IDENTIFIERS.includes(value[2] as string)
            ) {
                return ReasonCode.InvalidFormat;
            }
            if (length === 48) {
                for (let i = 0; i < 48; i += 12) {
                    const field = value.slice(i, i + 11);
                    if (String(Boleto.fieldCheckDigit(value, field)) !== value[i + 11]) {
                        return ReasonCode.BadCheckDigit;
                    }
                }
            }
        } else if (length === 47) {
            for (const [start, end] of [
                [0, 9],
                [10, 20],
                [21, 31],
            ] as const) {
                if (String(mod10(value.slice(start, end))) !== value[end]) {
                    return ReasonCode.BadCheckDigit;
                }
            }
        }

        return Boleto.generalCheckDigitOk(Boleto.barcodeOf(value))
            ? null
            : ReasonCode.BadCheckDigit;
    }

    /**
     * The boleto family: a value that starts with 8 (the FEBRABAN product identifier of
     * arrecadação) or has 48 digits is arrecadação, anything else is bancário.
     */
    private static typeOf(value: string): BoletoType {
        return value[0] === '8' || value.length === 48 ? 'arrecadacao' : 'bancario';
    }

    /** Module 10 for value identifiers 6 and 7, module 11 for 8 and 9. */
    private static fieldCheckDigit(value: string, field: string): number {
        return value[2] === '6' || value[2] === '7' ? mod10(field) : mod11Arrecadacao(field);
    }

    /** The general check digit of an arrecadação barcode, over its 43 other digits. */
    private static arrecadacaoCheckDigit(digits: string): number {
        return Boleto.fieldCheckDigit(digits, digits);
    }

    /** Whether the general check digit of a 44-digit barcode verifies. */
    private static generalCheckDigitOk(barcode: string): boolean {
        if (barcode[0] === '8') {
            const rest = barcode.slice(0, 3) + barcode.slice(4);
            return String(Boleto.arrecadacaoCheckDigit(rest)) === barcode[3];
        }
        return String(mod11Bancario(barcode.slice(0, 4) + barcode.slice(5))) === barcode[4];
    }

    /** The 44-digit barcode of a barcode or typeable line (47 or 48 digits). */
    private static barcodeOf(value: string): string {
        if (value.length === 47) {
            return (
                value.slice(0, 4) +
                value.slice(32) +
                value.slice(4, 9) +
                value.slice(10, 20) +
                value.slice(21, 31)
            );
        }
        if (value.length === 48) {
            return (
                value.slice(0, 11) + value.slice(12, 23) + value.slice(24, 35) + value.slice(36, 47)
            );
        }
        return value;
    }

    /** The typeable line (digits only) of a valid 44-digit barcode. */
    private static lineOf(barcode: string): string {
        if (barcode[0] === '8') {
            let line = '';
            for (let i = 0; i < 44; i += 11) {
                const field = barcode.slice(i, i + 11);
                line += field + Boleto.fieldCheckDigit(barcode, field);
            }
            return line;
        }
        const field1 = barcode.slice(0, 4) + barcode.slice(19, 24);
        const field2 = barcode.slice(24, 34);
        const field3 = barcode.slice(34);
        return (
            field1 +
            mod10(field1) +
            field2 +
            mod10(field2) +
            field3 +
            mod10(field3) +
            barcode.slice(4, 19)
        );
    }

    /**
     * Decodes the boleto: type, barcode, typeable line, bank, due date, amount and segment.
     * Returns null when the value is not a valid boleto. The allow and deny lists are not
     * consulted: this reads the number itself.
     */
    parse(): BoletoInfo | null {
        if (this.doValidate() !== null) {
            return null;
        }
        const barcode = Boleto.barcodeOf(this.sanitize(this._raw));
        const linhaDigitavel = Boleto.lineOf(barcode);

        if (barcode[0] === '8') {
            const identifier = Number(barcode[2]);
            return {
                type: 'arrecadacao',
                barcode,
                linhaDigitavel,
                bankCode: null,
                currencyCode: null,
                dueFactor: null,
                dueDate: null,
                amountInCents: identifier % 2 === 0 ? Number(barcode.slice(4, 15)) : null,
                segment: Number(barcode[1]),
                segmentName: SEGMENTS[barcode[1] as string] as string,
                valueIdentifier: identifier,
                freeField: null,
            };
        }

        const dueFactor = Number(barcode.slice(5, 9));
        return {
            type: 'bancario',
            barcode,
            linhaDigitavel,
            bankCode: barcode.slice(0, 3),
            currencyCode: barcode[3] as string,
            dueFactor,
            dueDate:
                dueFactor < 1000
                    ? null
                    : new Date(FACTOR_BASE + (dueFactor - 1000) * DAY_MS)
                          .toISOString()
                          .slice(0, 10),
            amountInCents: Number(barcode.slice(9, 19)),
            segment: null,
            segmentName: null,
            valueIdentifier: null,
            freeField: barcode.slice(19),
        };
    }

    /** The 44-digit barcode, or null when the value is not a valid boleto. */
    toBarcode(): string | null {
        return this.parse()?.barcode ?? null;
    }

    /** The typeable line (digits only), or null when the value is not a valid boleto. */
    toLinhaDigitavel(): string | null {
        return this.parse()?.linhaDigitavel ?? null;
    }

    /** The boleto family. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ type: Boleto.typeOf(normalized) });
    }

    /**
     * Masks of the typeable line: `00000.00000 00000.000000 00000.000000 0 00000000000000`
     * (bancário, 47 digits) and `00000000000-0 00000000000-0 00000000000-0 00000000000-0`
     * (arrecadação, 48 digits). A barcode (44 digits) has no mask.
     */
    protected mask(stripped: string): string {
        return stripped
            .replace(
                /^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/,
                '$1.$2 $3.$4 $5.$6 $7 $8',
            )
            .replace(
                /^(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)$/,
                '$1-$2 $3-$4 $5-$6 $7-$8',
            );
    }
}
