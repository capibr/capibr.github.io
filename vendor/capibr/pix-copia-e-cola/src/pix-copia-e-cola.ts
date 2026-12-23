import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Pix, type PixKeyType } from '@capibr/pix';

/** A static BR Code carries the PIX key; a dynamic one carries the URL of a payload. */
export type BrCodeType = 'static' | 'dynamic';

/** The fields of a valid PIX copia e cola (BR Code). */
export interface PixCopiaEColaInfo {
    /** `static` (a PIX key, field 26-01) or `dynamic` (a payload URL, field 26-25). */
    readonly type: BrCodeType;
    /** Field 01, Point of Initiation Method: `11` (static), `12` (single use) or null. */
    readonly pointOfInitiationMethod: string | null;
    /** Field 26-01, the PIX key, or null when the code has none. */
    readonly key: string | null;
    /** The type of the key (`cpf`, `cnpj`, `email`, `phone` or `evp`), or null. */
    readonly keyType: PixKeyType | null;
    /** Field 26-25, the payload URL without the protocol, or null. */
    readonly url: string | null;
    /** Field 26-02, the free text for the payer, or null. */
    readonly infoAdicional: string | null;
    /** Field 26-03, the ISPB of the cash-out facilitator (Pix Saque), or null. */
    readonly fss: string | null;
    /** Field 52, Merchant Category Code (`0000` when not informed). */
    readonly merchantCategoryCode: string;
    /** Field 53, Transaction Currency (`986`, the real). */
    readonly transactionCurrency: string;
    /** Field 54, Transaction Amount as written in the code (`100.50`), or null. */
    readonly amount: string | null;
    /** Field 58, Country Code (`BR`). */
    readonly countryCode: string;
    /** Field 59, Merchant Name (the payee). */
    readonly merchantName: string;
    /** Field 60, Merchant City. */
    readonly merchantCity: string;
    /** Field 61, Postal Code, or null. */
    readonly postalCode: string | null;
    /** Field 62-05, the transaction id, or null when absent or `***` (no id). */
    readonly txid: string | null;
    /** Field 63, the CRC16 as written in the code. */
    readonly crc: string;
}

/** The fields {@link PixCopiaECola.build} writes into a static BR Code. */
export interface PixCopiaEColaOptions {
    /** The PIX key (CPF, CNPJ, e-mail, phone in E.164 or random key), as the DICT has it. */
    readonly key: string;
    /** The payee's name, 1 to 25 characters. */
    readonly merchantName: string;
    /** The payee's city, 1 to 15 characters. */
    readonly merchantCity: string;
    /** The amount in cents (a positive integer); left out, the payer types the amount. */
    readonly amountInCents?: number;
    /** The transaction id: 1 to 25 letters and digits, or `***` (the default, no id). */
    readonly txid?: string;
    /** Free text shown to the payer (field 26-02). */
    readonly infoAdicional?: string;
    /** The payee's postal code (field 61). */
    readonly postalCode?: string;
    /** Merchant Category Code, 4 digits (`0000`, the default, when not informed). */
    readonly merchantCategoryCode?: string;
    /** When true, writes field 01 as `12`: the code pays only once. */
    readonly unique?: boolean;
}

/** The GUI of the PIX arrangement in a Merchant Account Information template. */
const GUI = 'br.gov.bcb.pix';
/** What trim() removes in PHP: space, tab, line feed, carriage return, NUL and vertical tab. */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);
/** Root objects every PIX BR Code carries besides 00 (first), 63 (last) and the PIX MAI. */
const MANDATORY = ['52', '53', '58', '59', '60', '62'];
/** Maximum length of each root object (EMV QRCPS and Manual do BR Code tables). */
const ROOT_MAX: Readonly<Record<string, number>> = { '54': 13, '59': 25, '60': 15 };
/** Fixed length of each root object that has one. */
const ROOT_FIXED: Readonly<Record<string, number>> = {
    '00': 2,
    '01': 2,
    '52': 4,
    '53': 3,
    '58': 2,
    '63': 4,
};

/** One data object: its two-digit ID and its value. */
type DataObject = readonly [string, string];

/**
 * Splits `value` into ID, length and value objects (EMV TLV): a two-digit ID, a two-digit
 * length from 01 to 99 counted in characters, then the value. Null when it does not split.
 */
function parseTlv(value: string): DataObject[] | null {
    const chars = Array.from(value);
    const objects: DataObject[] = [];
    let i = 0;
    while (i < chars.length) {
        // At most 4 characters: the ID and the length, all digits.
        const head = chars.slice(i, i + 4).join('');
        const length = Number(head.slice(2));
        if (!/\d{4}/.test(head) || length === 0 || i + 4 + length > chars.length) {
            return null;
        }
        objects.push([head.slice(0, 2), chars.slice(i + 4, i + 4 + length).join('')]);
        i += 4 + length;
    }
    return objects;
}

/** Number of characters (Unicode code points) of `value`. */
function charLength(value: string): number {
    return Array.from(value).length;
}

/** One data object written as ID, two-digit length and value. */
function tlv(id: string, value: string): string {
    const length = charLength(value);
    if (length < 1 || length > 99) {
        throw new RangeError(`Field ${id} must have 1 to 99 characters`);
    }
    return id + String(length).padStart(2, '0') + value;
}

/**
 * CRC16-CCITT-FALSE (polynomial 0x1021, initial value 0xFFFF) over the UTF-8 bytes of
 * `text`, as 4 upper-case hexadecimal digits.
 */
function crc16(text: string): string {
    let crc = 0xffff;
    for (const byte of new TextEncoder().encode(text)) {
        crc ^= byte << 8;
        for (let bit = 0; bit < 8; bit++) {
            crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** The parsed objects of a well-formed BR Code. */
interface Parsed {
    readonly root: ReadonlyMap<string, string>;
    readonly mai: ReadonlyMap<string, string>;
    readonly additional: ReadonlyMap<string, string>;
}

/**
 * Reads, validates and builds the PIX copia e cola: the BR Code text (EMV QRCPS
 * Merchant-Presented Mode, as the Banco Central adopts it for PIX) that a payer pastes into
 * the bank app.
 *
 * Validation checks the structure (ID, length and value objects, 00 first and 63 last, no
 * repeated object), the mandatory objects, the PIX Merchant Account Information (GUI
 * `br.gov.bcb.pix` with a key or a URL), the length and the content of each known object,
 * the PIX key (through `@capibr/pix`) and the CRC16. It works offline: it does not fetch the
 * payload of a dynamic code or look the key up in the DICT.
 */
export class PixCopiaECola extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pix-copia-e-cola';
    }

    /**
     * Builds a static BR Code (PIX copia e cola) from its fields.
     *
     * @throws {RangeError} When a field does not fit the BR Code: an amount that is not a
     *   positive integer of cents, a value longer than 99 characters, or a code that would
     *   not validate (an invalid key, a name over 25 characters, a city over 15, a txid with
     *   other characters than letters and digits, and so on).
     */
    static build(options: PixCopiaEColaOptions): string {
        const amount = options.amountInCents;
        if (amount !== undefined && (!Number.isSafeInteger(amount) || amount < 1)) {
            throw new RangeError('amountInCents must be a positive integer');
        }
        const mai =
            tlv('00', GUI) +
            tlv('01', options.key) +
            (options.infoAdicional === undefined ? '' : tlv('02', options.infoAdicional));
        const payload =
            tlv('00', '01') +
            (options.unique === true ? tlv('01', '12') : '') +
            tlv('26', mai) +
            tlv('52', options.merchantCategoryCode ?? '0000') +
            tlv('53', '986') +
            (amount === undefined
                ? ''
                : tlv(
                      '54',
                      `${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, '0')}`,
                  )) +
            tlv('58', 'BR') +
            tlv('59', options.merchantName) +
            tlv('60', options.merchantCity) +
            (options.postalCode === undefined ? '' : tlv('61', options.postalCode)) +
            tlv('62', tlv('05', options.txid ?? '***')) +
            '6304';
        const code = payload + crc16(payload);

        const result = new PixCopiaECola(code).validate();
        if (!result.valid) {
            throw new RangeError(`Invalid BR Code: ${String(result.reason)}`);
        }
        return code;
    }

    /**
     * Generates a valid static BR Code for test data: a generated key of the given type
     * (a random key by default), a fictitious payee, a random amount and a random txid.
     */
    static generate(keyType: PixKeyType = 'evp'): string {
        return PixCopiaECola.build({
            key: Pix.generate(keyType),
            merchantName: 'FULANO DE TAL',
            merchantCity: 'BRASILIA',
            amountInCents: randomInt(1, 1_000_000),
            txid: `CAPIBR${randomDigits(10)}`,
        });
    }

    /**
     * The BR Code is text: the value is kept as typed, without the surrounding characters
     * that PHP's trim() removes (space, tab, line feed, carriage return, NUL and vertical tab),
     * so that both languages trim the same way.
     */
    protected sanitize(value: string): string {
        let start = 0;
        while (TRIMMED.has(value.charAt(start))) {
            start++;
        }
        let end = value.length;
        while (TRIMMED.has(value.charAt(end - 1))) {
            end--;
        }
        return value.slice(start, end);
    }

    /**
     * Splits the code into its objects and finds the PIX template. Null when the text is not
     * Unicode, does not split into objects, repeats a root object, does not start with 00 or
     * end with 63, lacks a mandatory object, has a template that does not split, or has no
     * PIX template.
     */
    private static structure(value: string): Parsed | null {
        // A lone surrogate is a JavaScript string that is not Unicode text (invalid UTF-8 in PHP).
        const objects = /\p{Cs}/u.test(value) ? null : parseTlv(value);
        if (objects === null) {
            return null;
        }
        const root = new Map(objects);
        if (
            objects.length === 0 ||
            root.size !== objects.length ||
            (objects[0] as DataObject)[0] !== '00' ||
            (objects[objects.length - 1] as DataObject)[0] !== '63' ||
            MANDATORY.some((id) => !root.has(id))
        ) {
            return null;
        }
        const additional = parseTlv(root.get('62') as string);
        let mai: Map<string, string> | null = null;
        for (const [id, content] of objects) {
            if (id >= '26' && id <= '51') {
                const template = parseTlv(content);
                if (template === null) {
                    return null;
                }
                const sub = new Map(template);
                const gui = sub.get('00')?.replace(/[A-Z]/g, (c) => c.toLowerCase());
                if (mai === null && gui === GUI) {
                    mai = sub;
                }
            }
        }
        if (additional === null || mai === null) {
            return null;
        }
        return { root, mai, additional: new Map(additional) };
    }

    /** True when an object present in `objects` breaks its length in `fixed` or `max`. */
    private static badLength(
        objects: ReadonlyMap<string, string>,
        fixed: Readonly<Record<string, number>>,
        max: Readonly<Record<string, number>>,
    ): boolean {
        for (const [id, content] of objects) {
            const length = charLength(content);
            if (
                (id in fixed && length !== fixed[id]) ||
                (id in max && length > (max[id] as number))
            ) {
                return true;
            }
        }
        return false;
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);
        const parsed = PixCopiaECola.structure(value);
        if (parsed === null) {
            return ReasonCode.InvalidFormat;
        }
        const { root, mai, additional } = parsed;

        // The key (77), infoAdicional (72) and URL (77) limits of the manual need no check of
        // their own: they are what the 99-character template leaves next to the 14-character GUI.
        if (
            PixCopiaECola.badLength(root, ROOT_FIXED, ROOT_MAX) ||
            PixCopiaECola.badLength(mai, { '03': 8 }, {}) ||
            PixCopiaECola.badLength(additional, {}, { '05': 25 })
        ) {
            return ReasonCode.WrongLength;
        }

        // An absent URL reads as '' (a present one has at least 1 character), an absent fss
        // as '' and an absent txid as '***' (no id), so that each check below reads one value.
        const key = mai.get('01');
        const url = mai.get('25') ?? '';
        const amount = root.get('54');
        if (
            root.get('00') !== '01' ||
            !['11', '12', undefined].includes(root.get('01')) ||
            /\D/.test(root.get('52') as string) ||
            root.get('53') !== '986' ||
            (amount !== undefined &&
                !(/^(\d+\.?\d*|\.\d+)$/.test(amount) && /[1-9]/.test(amount))) ||
            root.get('58') !== 'BR' ||
            /[^0-9A-Fa-f]/.test(root.get('63') as string) ||
            (key === undefined && url === '') ||
            /^https?:\/\//i.test(url) ||
            /\D/.test(mai.get('03') ?? '') ||
            !/^(\*\*\*|[A-Za-z0-9]+)$/.test(additional.get('05') ?? '***')
        ) {
            return ReasonCode.InvalidFormat;
        }
        if (key !== undefined) {
            const result = new Pix(key).validate();
            if (!result.valid) {
                return result.reason;
            }
            if (result.normalized !== key) {
                return ReasonCode.InvalidFormat;
            }
        }

        const crc = root.get('63') as string;
        return crc16(value.slice(0, value.length - 4)) === crc.toUpperCase()
            ? null
            : ReasonCode.BadCheckDigit;
    }

    /** The parsed fields of a valid code, or null. The allow and deny lists are not consulted. */
    parse(): PixCopiaEColaInfo | null {
        if (this.doValidate() !== null) {
            return null;
        }
        const { root, mai, additional } = PixCopiaECola.structure(
            this.sanitize(this._raw),
        ) as Parsed;
        const key = mai.get('01') ?? null;
        const txid = additional.get('05') ?? null;

        return {
            type: mai.has('25') ? 'dynamic' : 'static',
            pointOfInitiationMethod: root.get('01') ?? null,
            key,
            keyType: key === null ? null : (new Pix(key).validate().meta?.keyType as PixKeyType),
            url: mai.get('25') ?? null,
            infoAdicional: mai.get('02') ?? null,
            fss: mai.get('03') ?? null,
            merchantCategoryCode: root.get('52') as string,
            transactionCurrency: root.get('53') as string,
            amount: root.get('54') ?? null,
            countryCode: root.get('58') as string,
            merchantName: root.get('59') as string,
            merchantCity: root.get('60') as string,
            postalCode: root.get('61') ?? null,
            txid: txid === '***' ? null : txid,
            crc: root.get('63') as string,
        };
    }

    /** Whether the code is static or dynamic, and the type of its PIX key. */
    protected extractMeta(): DocumentMeta {
        const info = this.parse() as PixCopiaEColaInfo;
        return documentMeta({ type: info.type, keyType: info.keyType });
    }
}
