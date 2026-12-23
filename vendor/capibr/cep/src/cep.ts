import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Validates Brazilian CEP (Código de Endereçamento Postal) numbers.
 *
 * Format-only: a CEP is valid when exactly 8 digits remain once every other
 * character is removed. There is no check digit.
 */
export class Cep extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cep';
    }

    /**
     * Generates a valid CEP (8 random digits; format-only, no check digit).
     *
     * @param formatted When true, returns the masked form (00000-000).
     * @returns A number that always passes {@link validate}.
     */
    static generate(formatted = false): string {
        const value = randomDigits(8);
        return formatted ? new Cep(value).format() : value;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // CEP (postal code) must have exactly 8 digits.
        // This is a format check only: range and locality rules belong to the consuming
        // application, since Correios (ECT) may assign new ranges after this release.
        return digits.length === 8 ? null : ReasonCode.WrongLength;
    }

    /** Canonical CEP mask: 00000-000. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{5})(\d{3})$/, '$1-$2');
    }
}
