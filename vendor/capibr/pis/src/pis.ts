import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/** Weights of the 10 base digits, left to right. */
const WEIGHTS: readonly number[] = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Validates Brazilian PIS/PASEP/NIT (Programa de Integração Social) numbers.
 *
 * PIS, PASEP, NIT and NIS share the same 11-digit number and the same Mod-11
 * check digit, so this class validates all of them.
 */
export class Pis extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pis';
    }

    /**
     * Generates a valid PIS/PASEP.
     *
     * @param formatted When true, returns the masked form (000.00000.00-0).
     * @returns A number that always passes {@link validate}.
     */
    static generate(formatted = false): string {
        // 10 random base digits, avoiding the all-same-digit sequence (reserved as invalid).
        let base: string;
        do {
            base = randomDigits(10);
        } while (Pis.isRepeated(base));

        const value = base + Pis.checkDigit(base);

        return formatted ? new Pis(value).format() : value;
    }

    /**
     * Mod-11 check digit over the 10 base digits (weights 3, 2, 9, 8, 7, 6, 5, 4, 3, 2).
     * 11 - remainder, except that 10 and 11 (remainder 1 or 0) give 0.
     */
    private static checkDigit(base: string): number {
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += Number(base[i]) * WEIGHTS[i];
        }
        const dv = 11 - (sum % 11);
        return dv === 10 || dv === 11 ? 0 : dv;
    }

    /** True when every character of `digits` is the same (000..., 111..., and so on). */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // PIS must have exactly 11 digits.
        if (digits.length !== 11) {
            return ReasonCode.WrongLength;
        }

        // Caixa Econômica Federal never issues an 11-same-digit sequence (000...000, 111...111).
        if (Pis.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        // The 11th digit is the check digit of the first 10.
        return digits[10] === String(Pis.checkDigit(digits)) ? null : ReasonCode.BadCheckDigit;
    }

    /** Canonical PIS mask: 000.00000.00-0. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{5})(\d{2})(\d)$/, '$1.$2.$3-$4');
    }
}
