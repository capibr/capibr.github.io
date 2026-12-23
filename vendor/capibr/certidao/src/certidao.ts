import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Book-type digit (position 15) to certificate kind. */
const BOOK_TYPES: Readonly<Record<string, string>> = {
    '1': 'birth', // Livro A
    '2': 'marriage', // Livro B
    '3': 'marriage', // Livro B-Auxiliar
    '4': 'death', // Livro C
    '5': 'stillbirth', // Livro C-Auxiliar (natimorto)
    '7': 'other', // Livro E
};

/**
 * Validates the matrícula of Brazilian civil registry certificates (birth, marriage and
 * death), the nationwide 32-digit number of CNJ Provimento 63/2017, consolidated by
 * Provimento 149/2023.
 *
 * Layout (32 digits): CNS of the registry office (6), acervo (2), RCPN (2), year (4),
 * book type (1), book (5), sheet (3), term (7), D1 (1), D2 (1).
 *
 * Check digits use Mod-11 with a x10 step: each digit is (weighted sum x 10) % 11, where a
 * remainder of 10 gives 1. Not to be confused with the 20-digit judicial process number or
 * the real-estate CNM, which use Mod-97.
 */
export class Certidao extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'certidao';
    }

    /**
     * Generates a valid 32-digit matrícula: a random registry office code, acervo 01,
     * RCPN 55, a year from 1976 to 2025, one of the known book types, a random book, sheet
     * and term, then both check digits. For fixtures only: it does not point to a real record.
     *
     * @returns A number that always passes {@link validate}.
     */
    static generate(): string {
        const bookTypes = Object.keys(BOOK_TYPES);
        const base =
            randomDigits(6) +
            '01' +
            '55' +
            String(randomInt(1976, 2025)) +
            bookTypes[randomInt(0, bookTypes.length - 1)] +
            randomDigits(5) +
            randomDigits(3) +
            randomDigits(7);
        const d1 = Certidao.checkDigit(base, 31);
        const d2 = Certidao.checkDigit(base + d1, 32);

        return `${base}${d1}${d2}`;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // A matrícula has exactly 32 digits.
        if (digits.length !== 32) {
            return ReasonCode.WrongLength;
        }

        const d1 = Certidao.checkDigit(digits.slice(0, 30), 31);
        const d2 = Certidao.checkDigit(digits.slice(0, 31), 32);

        if (digits[30] !== String(d1) || digits[31] !== String(d2)) {
            return ReasonCode.BadCheckDigit;
        }

        return null;
    }

    /**
     * Mod-11 x10 check digit: weighted sum of `digits` with descending weights from
     * `startWeight` down to 2, then (sum x 10) % 11; a remainder of 10 gives 1.
     */
    private static checkDigit(digits: string, startWeight: number): number {
        let sum = 0;
        for (let i = 0, w = startWeight; i < digits.length; i++, w--) {
            sum += Number(digits[i]) * w;
        }
        const dv = (sum * 10) % 11;
        return dv === 10 ? 1 : dv;
    }

    /** Certificate kind from the book-type digit (position 15); null for an unmapped digit. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ type: BOOK_TYPES[normalized.charAt(14)] });
    }
}
