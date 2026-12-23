import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    ValidationException,
    type DocumentMeta,
} from '@capibr/core';
import { all as allDdds, info as dddInfo, type DddInfo } from '@capibr/ddd';
import { SHORT_CODES } from './short-codes.js';
import type { TelefoneInfo, TelefoneType } from './types.js';

/**
 * Series of the non-geographic codes (Código Não Geográfico, 10 digits dialled after the
 * national prefix 0), Resolução Anatel 749/2022, art. 18.
 */
const NON_GEOGRAPHIC: ReadonlyMap<string, TelefoneType> = new Map<string, TelefoneType>([
    ['300', 'shared_cost'],
    ['303', 'shared_cost'],
    ['500', 'donation'],
    ['800', 'toll_free'],
    ['900', 'premium_rate'],
]);

/**
 * Validates Brazilian phone numbers by Anatel's numbering plan (Resolução Anatel
 * 749/2022): numbers with an area code (landline, mobile, satellite), non-geographic
 * numbers (0300, 0303, 0500, 0800, 0900) and designated short codes (190, 192 and others).
 *
 * The input may carry the country code (`+55`), the national prefix `0`, a carrier
 * selection code (`0 21 11 ...`), ASCII whitespace, dots, hyphens and parentheses.
 */
export class Telefone extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'telefone';
    }

    /**
     * Generates a valid number of the given kind, for test data.
     *
     * Mobile numbers start with 9 and landlines with 2 to 5, the ranges in use; the
     * plan also reserves 7 and 8 (mobile) and 6 (landline) for later use.
     *
     * @param type The kind of number (default `'mobile'`).
     * @param ddd The area code for landline, mobile and satellite numbers; a random
     *   one when left out. Ignored by the other kinds.
     * @param formatted When true, returns the national form ({@link format}).
     * @throws {@link ValidationException} (reason `unknown_uf`) When `ddd` is not a
     *   Código Nacional in force.
     * @throws RangeError When `type` is not a {@link TelefoneType}.
     */
    static generate(
        type: TelefoneType = 'mobile',
        ddd: string | number | null = null,
        formatted = false,
    ): string {
        const value = Telefone.draw(type, ddd);
        return formatted ? new Telefone(value).format() : value;
    }

    private static draw(type: TelefoneType, ddd: string | number | null): string {
        const shortCodes = [...SHORT_CODES].filter(([, t]) => t === type).map(([code]) => code);
        if (shortCodes.length > 0) {
            return shortCodes[randomInt(0, shortCodes.length - 1)] as string;
        }

        const series = [...NON_GEOGRAPHIC].filter(([, t]) => t === type).map(([s]) => s);
        if (series.length > 0) {
            return `0${series[randomInt(0, series.length - 1)] as string}${randomDigits(7)}`;
        }

        if (type !== 'mobile' && type !== 'landline' && type !== 'satellite') {
            throw new RangeError(`telefone: unknown type ${JSON.stringify(type)}`);
        }

        const area = Telefone.areaCode(ddd);
        if (type === 'mobile') {
            return `${area}9${randomDigits(8)}`;
        }
        return type === 'landline'
            ? `${area}${randomInt(2, 5)}${randomDigits(7)}`
            : `${area}700${randomDigits(6)}`;
    }

    /** The given area code, checked, or a random one in force. */
    private static areaCode(ddd: string | number | null): string {
        if (ddd === null) {
            const codes = allDdds();
            return (codes[randomInt(0, codes.length - 1)] as { ddd: string }).ddd;
        }
        const entry = dddInfo(ddd);
        if (entry === null) {
            throw new ValidationException('telefone', ReasonCode.UnknownUf, String(ddd));
        }
        return entry.ddd;
    }

    /**
     * Brings the number to its national form: drops ASCII whitespace, dots, hyphens and
     * parentheses, then the country code (`+55`, or `55` before 10 or 11 digits), the
     * national prefix `0` with a carrier selection code (`0` + 2 digits before 10 or 11
     * digits) or alone (before 10 or 11 digits). A non-geographic number keeps its `0`.
     * Any other character is kept, so that validation reports it as invalid_format.
     */
    protected sanitize(value: string): string {
        const s = value.replace(/[\t\n\v\f\r ().-]/g, '');
        if (s.startsWith('+55')) {
            return s.slice(3);
        }
        if (/^55\d{10,11}$/.test(s)) {
            return s.slice(2);
        }
        if (/^0[1-9]{2}\d{10,11}$/.test(s)) {
            return s.slice(3);
        }
        if (/^0\d{10,11}$/.test(s) && !Telefone.isNonGeographic(s)) {
            return s.slice(1);
        }
        return s;
    }

    /** True for 0 + one of the non-geographic series + 7 digits. */
    private static isNonGeographic(value: string): boolean {
        return /^0\d{10}$/.test(value) && NON_GEOGRAPHIC.has(value.slice(1, 4));
    }

    protected doValidate(): ReasonCode | null {
        const n = this.sanitize(this._raw);

        if (/\D/.test(n)) {
            return ReasonCode.InvalidFormat;
        }

        // Short codes: 3 digits (art. 13), some with extension digits (art. 14, § 3).
        if (n.length >= 3 && n.length <= 5) {
            return SHORT_CODES.has(n) ? null : ReasonCode.InvalidFormat;
        }

        // A number that still starts with 0 can only be a non-geographic one (art. 18).
        if (n.startsWith('0')) {
            return Telefone.isNonGeographic(n) ? null : ReasonCode.WrongLength;
        }

        // Area code + 8-digit user code starting with 2 to 6 (art. 11), or + 9-digit user
        // code starting with 7, 8 or 9 (art. 12).
        const pattern = n.length === 10 ? /^[2-6]/ : n.length === 11 ? /^[7-9]/ : null;
        if (pattern === null) {
            return ReasonCode.WrongLength;
        }
        if (!pattern.test(n.slice(2))) {
            return ReasonCode.InvalidFormat;
        }

        return dddInfo(n.slice(0, 2)) === null ? ReasonCode.UnknownUf : null;
    }

    /** Kind of a valid number, and the state of its area code when it has one. */
    protected extractMeta(normalized: string): DocumentMeta {
        const type = Telefone.typeOf(normalized);
        // A valid number with an area code has one in force, so info() is not null here.
        const uf = Telefone.hasAreaCode(type)
            ? (dddInfo(normalized.slice(0, 2)) as DddInfo).uf
            : null;
        return documentMeta({ type, uf });
    }

    private static hasAreaCode(type: TelefoneType): boolean {
        return type === 'landline' || type === 'mobile' || type === 'satellite';
    }

    /**
     * Kind of a valid number. A number with an area code never matches a non-geographic
     * series at positions 2 to 4: its user code starts with 2 to 9, and every series has a
     * 0 in the middle.
     */
    private static typeOf(n: string): TelefoneType {
        return (
            SHORT_CODES.get(n) ??
            NON_GEOGRAPHIC.get(n.slice(1, 4)) ??
            (n.length === 10 ? 'landline' : n.startsWith('700', 2) ? 'satellite' : 'mobile')
        );
    }

    /**
     * Kind, area code and state of a valid number; `null` when the number is not valid
     * or was accepted by the allow list only (which proves nothing about its shape).
     */
    info(): TelefoneInfo | null {
        const { meta, normalized } = this.validate();
        if (meta === null) {
            return null;
        }
        const type = meta.type as TelefoneType;
        return {
            type,
            ddd: Telefone.hasAreaCode(type) ? normalized.slice(0, 2) : null,
            uf: meta.uf,
        };
    }

    /**
     * The number in E.164 form (`+5511987654321`) when it has an area code; any other
     * value is returned as {@link strip} gives it (best-effort, does not validate).
     */
    formatE164(): string {
        const n = this.strip();
        return /^[1-9]\d{9,10}$/.test(n) ? `+55${n}` : n;
    }

    /**
     * National form: `(11) 2345-6789`, `(11) 98765-4321`, `0800 123 4567`; a short code or
     * a value that fits no mask is returned as {@link strip} gives it.
     */
    protected mask(stripped: string): string {
        return stripped
            .replace(/^([1-9]\d)(\d{4})(\d{4})$/, '($1) $2-$3')
            .replace(/^([1-9]\d)(\d{5})(\d{4})$/, '($1) $2-$3')
            .replace(/^(0\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
    }
}
