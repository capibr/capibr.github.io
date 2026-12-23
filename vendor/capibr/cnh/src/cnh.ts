import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Validates the registration number of the Brazilian CNH (Carteira Nacional de
 * Habilitação): 9 base digits and 2 check digits.
 *
 * Check digits, over the 9 base digits:
 *  1. DV1: weighted sum with weights 9 down to 1, modulo 11. A remainder of 10 gives 0
 *     and marks DV1 as overflowed.
 *  2. DV2: weighted sum with weights 1 up to 9, modulo 11. When DV1 overflowed, 2 is
 *     subtracted, wrapping a negative result by adding 9 (so 0 becomes 9 and 1 becomes 10).
 *     A result of 10 gives 0.
 *
 * The CNH has no canonical mask: format() returns the digits.
 */
export class Cnh extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cnh';
    }

    /**
     * Generates a valid CNH registration number (11 digits, no mask).
     *
     * @returns A number that always passes {@link validate}.
     */
    static generate(): string {
        // A base of one digit repeated nine times gives that digit eleven times,
        // which validation rejects as known_invalid, so it is drawn again.
        let base: string;
        do {
            base = randomDigits(9);
        } while (Cnh.isRepeated(base));

        return base + Cnh.checkDigits(base);
    }

    /**
     * The two check digits of the first 9 digits of `digits` (the base), as a 2-character
     * string. Any digit after the ninth is ignored.
     */
    private static checkDigits(digits: string): string {
        let sum1 = 0;
        let sum2 = 0;
        for (let i = 0; i < 9; i++) {
            const digit = digits.charCodeAt(i) - 48;
            sum1 += digit * (9 - i);
            sum2 += digit * (i + 1);
        }

        let dv1 = sum1 % 11;
        let dv2 = sum2 % 11;
        if (dv1 === 10) {
            dv1 = 0;
            // Subtract 2, adding 9 when the result is negative: the same as (dv2 + 9) % 11
            // for a remainder from 0 to 10.
            dv2 = (dv2 + 9) % 11;
        }
        if (dv2 === 10) {
            dv2 = 0;
        }

        return `${dv1}${dv2}`;
    }

    /** True when every character of `digits` is the same (000..., 111..., and so on). */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // A CNH registration number has exactly 11 digits.
        if (digits.length !== 11) {
            return ReasonCode.WrongLength;
        }

        // The issuing authority does not use a number made of one digit repeated.
        if (Cnh.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        return digits.slice(9) === Cnh.checkDigits(digits) ? null : ReasonCode.BadCheckDigit;
    }
}
