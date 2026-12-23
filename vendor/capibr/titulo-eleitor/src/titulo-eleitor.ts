import { AbstractValidatableDocument, randomInt, ReasonCode } from '@capibr/core';

/**
 * Validates Brazilian voter registration numbers (título de eleitor, número de
 * inscrição eleitoral).
 *
 * The 12 digits are an 8-digit sequential number, the 2-digit code of the state
 * where the registration was made (01 to 28), and two Mod-11 check digits: the
 * first over the sequential number, the second over the state code followed by
 * the first check digit (Resolução TSE nº 23.659/2021, art. 36).
 */
export class TituloEleitor extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'titulo-eleitor';
    }

    /**
     * Generates a valid voter registration number.
     *
     * @param _formatted Ignored: the título de eleitor has no canonical mask, so the value is
     *   the same either way. The flag is kept so every Capibr generator takes the same arguments.
     * @returns A number that always passes {@link validate}.
     */
    static generate(_formatted?: boolean): string {
        // 8-digit sequential number and a state code from 01 to 28.
        const serial = String(randomInt(1, 99999999)).padStart(8, '0');
        const uf = String(randomInt(1, 28)).padStart(2, '0');

        const dv1 = TituloEleitor.firstCheckDigit(serial);
        const dv2 = TituloEleitor.secondCheckDigit(uf, dv1);
        return serial + uf + dv1 + dv2;
    }

    /** Weighted sum of the sequential number (weights 2 to 9), mod 11; 10 gives 0. */
    private static firstCheckDigit(serial: string): number {
        let sum = 0;
        for (let i = 0; i < serial.length; i++) {
            sum += Number(serial[i]) * (i + 2);
        }
        const dv = sum % 11;
        return dv === 10 ? 0 : dv;
    }

    /** State code digits and the first check digit (weights 7, 8, 9), mod 11; 10 gives 0. */
    private static secondCheckDigit(uf: string, dv1: number): number {
        let sum = dv1 * 9;
        for (let i = 0; i < uf.length; i++) {
            sum += Number(uf[i]) * (i + 7);
        }
        const dv = sum % 11;
        return dv === 10 ? 0 : dv;
    }

    /** True when every character of `digits` is the same (000..., 111..., and so on). */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // The registration number has exactly 12 digits.
        if (digits.length !== 12) {
            return ReasonCode.WrongLength;
        }

        // The electoral court does not issue all-same-digit sequences.
        if (TituloEleitor.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        const uf = digits.slice(8, 10);
        const dv1 = TituloEleitor.firstCheckDigit(digits.slice(0, 8));
        const dv2 = TituloEleitor.secondCheckDigit(uf, dv1);

        if (digits[10] !== String(dv1) || digits[11] !== String(dv2)) {
            return ReasonCode.BadCheckDigit;
        }

        // The state code runs from 01 (SP) to 28 (Exterior, ZZ): Resolução TSE nº 23.659/2021,
        // art. 36, sole paragraph, item b.
        const code = Number(uf);
        if (code < 1 || code > 28) {
            return ReasonCode.UnknownUf;
        }

        return null;
    }
}
