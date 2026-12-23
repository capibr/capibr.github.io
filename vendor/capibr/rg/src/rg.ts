import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Cpf } from '@capibr/cpf';
import type { RgInfo, RgOptions } from './types.js';

/** The 27 federative units. */
const UFS: readonly string[] = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
];

/** Uppercases ASCII letters only, as PHP's strtoupper() does. */
function upperAscii(value: string): string {
    return value.replace(/[a-z]/g, (c) => c.toUpperCase());
}

/**
 * Validates the RG (carteira de identidade) number, and the Carteira de Identidade
 * Nacional (CIN), whose number is the CPF.
 *
 * Each state numbers its own RGs (Lei 7.116/1983 leaves the number to the issuing
 * body), and no state publishes a check-digit rule that could be confirmed in an official
 * source. So an RG is checked for its shape only: digits, optionally ending in `X`, 5 to
 * 14 characters once separators are dropped. With `cin: true` the number is a CPF and its
 * check digits are verified.
 */
export class Rg extends AbstractValidatableDocument {
    private readonly uf: string | null;
    private readonly ufUnknown: boolean;
    private readonly cin: boolean;

    constructor(value: string, options: RgOptions = {}) {
        super(value);
        const uf =
            typeof options.uf === 'string'
                ? upperAscii(options.uf.replace(/[\t\n\v\f\r ]/g, ''))
                : null;
        this.ufUnknown = uf !== null && !UFS.includes(uf);
        this.uf = this.ufUnknown ? null : uf;
        this.cin = options.cin === true;
    }

    protected documentName(): string {
        return 'rg';
    }

    /**
     * Generates a number for test data: a CPF when `cin` is true, otherwise 9 random digits
     * (an RG's shape; no state's check digit is computed, as none could be confirmed).
     *
     * @param options.cin Generate a CIN (a valid CPF).
     * @param options.formatted When true, a CIN comes masked as a CPF (000.000.000-00).
     */
    static generate(
        options: { readonly cin?: boolean; readonly formatted?: boolean } = {},
    ): string {
        return options.cin === true ? Cpf.generate(options.formatted === true) : randomDigits(9);
    }

    /**
     * A CIN keeps the CPF's digits only. An RG drops ASCII whitespace, dots, hyphens and
     * slashes and uppercases ASCII letters; any other character is kept, so that validation
     * reports it as invalid_format.
     */
    protected sanitize(value: string): string {
        return this.cin
            ? value.replace(/\D/g, '')
            : upperAscii(value.replace(/[\t\n\v\f\r ./-]/g, ''));
    }

    protected doValidate(): ReasonCode | null {
        const reason = this.cin ? new Cpf(this._raw).validate().reason : this.shapeReason();
        if (reason !== null) {
            return reason;
        }
        return this.ufUnknown ? ReasonCode.UnknownUf : null;
    }

    /** Digits, optionally ending in X, 5 to 14 characters. */
    private shapeReason(): ReasonCode | null {
        const value = this.sanitize(this._raw);
        if (!/^\d*X?$/.test(value)) {
            return ReasonCode.InvalidFormat;
        }
        return value.length < 5 || value.length > 14 ? ReasonCode.WrongLength : null;
    }

    /** The state passed in, and the kind of number (`'rg'` or `'cin'`). */
    protected extractMeta(): DocumentMeta {
        return documentMeta({ uf: this.uf, type: this.cin ? 'cin' : 'rg' });
    }

    /** A CIN takes the CPF mask (000.000.000-00); an RG has no national mask. */
    protected mask(stripped: string): string {
        return this.cin ? new Cpf(stripped).format() : stripped;
    }

    /**
     * Kind, state and whether check digits were verified, for a valid number; `null` when
     * it is not valid or was accepted by the allow list only.
     */
    info(): RgInfo | null {
        const { meta } = this.validate();
        return meta === null
            ? null
            : { type: this.cin ? 'cin' : 'rg', uf: meta.uf, checked: this.cin };
    }
}
