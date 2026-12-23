import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/**
 * Validates Brazilian CNS (Cartão Nacional de Saúde) numbers.
 *
 * Follows the Ministry of Health routine: a card starting with 1 or 2 is
 * definitive and derived from a PIS number; a card starting with 7, 8 or 9 is
 * provisional and only needs its weighted sum to be divisible by 11.
 */
export class Cns extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cns';
    }

    /**
     * Generates a valid CNS (provisional type, leading 7, 8 or 9).
     *
     * Provisional cards only require the weighted sum (15..1) to be divisible by
     * 11, so the first 14 digits are drawn at random and the last one is solved;
     * when no single digit closes the sum, it draws again. This avoids
     * reproducing the definitive-card (type 1 and 2) suffix rules.
     *
     * @param formatted When true, returns the masked form (000 0000 0000 0000).
     * @returns A number that always passes {@link validate}.
     */
    static generate(formatted = false): string {
        for (;;) {
            const head = randomDigits(14, String(randomInt(7, 9)));

            // Weighted sum (weights 15..2) of the first 14 digits; the 15th weight
            // is 1, so the last digit must make the total divisible by 11.
            const last = (11 - (Cns.weightedSum(head) % 11)) % 11;

            if (last < 10) {
                const value = head + last;
                return formatted ? new Cns(value).format() : value;
            }
            // A last digit of 10 does not exist: draw again.
        }
    }

    /** Sum of each digit of `digits` times its weight, from 15 down. */
    private static weightedSum(digits: string): number {
        let sum = 0;
        for (let i = 0; i < digits.length; i++) {
            sum += Number(digits[i]) * (15 - i);
        }
        return sum;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // CNS must have exactly 15 digits.
        if (digits.length !== 15) {
            return ReasonCode.WrongLength;
        }

        const first = digits[0];

        // Definitive (1 or 2): built from the PIS in the first 11 digits (weights 15 down
        // to 5). DV = 11 - remainder, with the Ministry of Health rules:
        //   - DV 11 becomes 0, suffix '000';
        //   - DV 10: add 2 to the sum, DV = 11 - new remainder, suffix '001';
        //   - otherwise suffix '000'.
        if (first === '1' || first === '2') {
            const pis = digits.slice(0, 11);
            let sum = Cns.weightedSum(pis);
            let dv = 11 - (sum % 11);
            let expected: string;

            if (dv === 11) {
                expected = pis + '0000';
            } else if (dv === 10) {
                sum += 2;
                dv = 11 - (sum % 11);
                expected = pis + '001' + String(dv);
            } else {
                expected = pis + '000' + String(dv);
            }

            return digits === expected ? null : ReasonCode.BadCheckDigit;
        }

        // Provisional (7, 8 or 9): the weighted sum (15 down to 1) must be divisible by 11.
        if (first === '7' || first === '8' || first === '9') {
            return Cns.weightedSum(digits) % 11 === 0 ? null : ReasonCode.BadCheckDigit;
        }

        // Any other leading digit is not a CNS range.
        return ReasonCode.InvalidFormat;
    }

    /** CNS type from the leading digit: 1 and 2 definitive, 7, 8 and 9 provisional. */
    protected extractMeta(normalized: string): DocumentMeta {
        const first = normalized[0];
        return documentMeta({
            type: first === '1' || first === '2' ? 'definitive' : 'provisional',
        });
    }

    /** Canonical CNS mask: 000 0000 0000 0000. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{4})(\d{4})(\d{4})$/, '$1 $2 $3 $4');
    }
}
