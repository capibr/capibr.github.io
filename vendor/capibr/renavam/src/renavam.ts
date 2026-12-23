import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Weights of the 10 base digits, left to right (the base read from its last digit takes
 * 2, 3, 4, 5, 6, 7, 8, 9, 2, 3).
 */
const WEIGHTS: readonly number[] = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Validates Brazilian RENAVAM (Registro Nacional de Veículos Automotores) numbers:
 * 10 base digits and 1 check digit.
 *
 * Check digit: weighted sum of the base (weights 2, 3, 4, 5, 6, 7, 8, 9, 2, 3 from the
 * last base digit to the first), then 11 minus the sum modulo 11; a result of 10 or 11
 * gives 0.
 *
 * The RENAVAM has no canonical mask: format() returns the digits.
 */
export class Renavam extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'renavam';
    }

    /**
     * Generates a valid RENAVAM (11 digits).
     *
     * @param _formatted The RENAVAM has no mask, so the number is the same either way;
     *   kept for the same signature as the other documents.
     * @returns A number that always passes {@link validate}.
     */
    static generate(_formatted?: boolean): string {
        let base: string;
        do {
            base = randomDigits(10);
        } while (Renavam.isRepeated(base));

        return base + Renavam.checkDigit(base);
    }

    /** Check digit of the first 10 digits of `digits` (the base); any later digit is ignored. */
    private static checkDigit(digits: string): number {
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += (digits.charCodeAt(i) - 48) * (WEIGHTS[i] as number);
        }
        const dv = 11 - (sum % 11);
        return dv >= 10 ? 0 : dv;
    }

    /** True when every character of `digits` is the same (000..., 111..., and so on). */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // A RENAVAM has exactly 11 digits.
        if (digits.length !== 11) {
            return ReasonCode.WrongLength;
        }

        // The national registry does not assign a number made of one digit repeated.
        if (Renavam.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        return digits[10] === String(Renavam.checkDigit(digits)) ? null : ReasonCode.BadCheckDigit;
    }
}
