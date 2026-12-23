import {
    AbstractValidatableDocument,
    documentMeta,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Letters a plate draws from, in the order the generator draws them. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Layouts of a 7-character plate. Validation and metadata only test a value that already
 * has 7 characters, so a 7-character pattern matches all of it without anchors.
 */
const MERCOSUL = /[A-Z]{3}\d[A-Z]\d{2}/;
const OLD = /[A-Z]{3}\d{4}/;

/**
 * Validates Brazilian vehicle plates in both layouts in use:
 *
 * - Mercosul: three letters, a digit, a letter and two digits (LLLNLNN, as in BRA1A23),
 *   written without a separator.
 * - Old (the gray plate, still valid until the vehicle changes plates): three letters and
 *   four digits (LLLNNNN), written with a hyphen (ABC-1234).
 *
 * meta.pattern says which one a valid plate uses: 'mercosul' or 'old'.
 */
export class Placa extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'placa';
    }

    /**
     * Generates a valid plate.
     *
     * @param formatted When true, an old plate comes with its hyphen (ABC-1234); a Mercosul
     *   plate has no separator, so it is the same either way.
     * @param old When true, the plate uses the old layout (LLLNNNN); otherwise the Mercosul
     *   layout (LLLNLNN).
     * @returns A plate that always passes {@link validate}.
     */
    static generate(formatted = false, old = false): string {
        const plate =
            Placa.letter() +
            Placa.letter() +
            Placa.letter() +
            Placa.digit() +
            (old ? Placa.digit() : Placa.letter()) +
            Placa.digit() +
            Placa.digit();

        return formatted ? new Placa(plate).format() : plate;
    }

    /** One letter from A to Z. */
    private static letter(): string {
        return LETTERS[randomInt(0, 25)] as string;
    }

    /** One digit from 0 to 9. */
    private static digit(): string {
        return String(randomInt(0, 9));
    }

    /**
     * A plate keeps its letters, so it cannot strip to digits only: uppercases ASCII
     * letters and removes every character that is not A-Z or 0-9 (separators, spaces
     * and any non-ASCII character).
     */
    protected sanitize(value: string): string {
        return value.replace(/[a-z]/g, (c) => c.toUpperCase()).replace(/[^A-Z0-9]/g, '');
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        // A plate has exactly 7 characters.
        if (value.length !== 7) {
            return ReasonCode.WrongLength;
        }

        // Mercosul (LLLNLNN) or old (LLLNNNN) layout.
        if (!MERCOSUL.test(value) && !OLD.test(value)) {
            return ReasonCode.InvalidFormat;
        }

        return null;
    }

    /** Layout of a valid plate in meta.pattern: 'old' or 'mercosul'. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ pattern: OLD.test(normalized) ? 'old' : 'mercosul' });
    }

    /** The old plate is written with a hyphen (ABC-1234); the Mercosul plate has none. */
    protected mask(stripped: string): string {
        return stripped.replace(/^([A-Z]{3})(\d{4})$/, '$1-$2');
    }
}
