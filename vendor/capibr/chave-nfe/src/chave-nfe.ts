import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Cnpj } from '@capibr/cnpj';
import { Cpf } from '@capibr/cpf';

/** Everything the 44 characters of a valid access key say. */
export interface ChaveNfeInfo {
    /** The state of the issuer, e.g. `SP` (from cUF, positions 1 and 2). */
    readonly uf: string;
    /** The IBGE code of the state, e.g. `35` (cUF). */
    readonly ufCode: string;
    /** Year of issue, 2000 plus the two digits of AAMM (positions 3 and 4). */
    readonly year: number;
    /** Month of issue, 1 to 12 (positions 5 and 6). */
    readonly month: number;
    /** The issuer: a 14-character CNPJ, or an 11-digit CPF (positions 7 to 20). */
    readonly issuer: string;
    /** `cnpj` or `cpf`. */
    readonly issuerType: 'cnpj' | 'cpf';
    /** The model code, e.g. `55` (mod, positions 21 and 22). */
    readonly model: string;
    /** The model name, e.g. `NF-e`. */
    readonly modelName: string;
    /** The model as a short identifier, e.g. `nfe` (also `meta.type`). */
    readonly modelType: string;
    /** The series, 3 digits (serie, positions 23 to 25). */
    readonly series: string;
    /** The document number, 9 digits (positions 26 to 34). */
    readonly number: string;
    /** The form of issue (tpEmis, position 35). */
    readonly emissionType: string;
    /** The authorizer site (nSiteAutoriz) of NFCom, NF3e, NFAg, NFGas and DC-e, else null. */
    readonly site: string | null;
    /** The kind of issuer (tpEmit) of the DC-e, else null. */
    readonly issuerKind: string | null;
    /** The numeric code (cNF and its equivalents): 8 digits, or 7 or 6 in some models. */
    readonly numericCode: string;
    /** The check digit (cDV, position 44). */
    readonly checkDigit: string;
}

/** IBGE codes of the 27 federative units. */
const UFS: Readonly<Record<string, string>> = {
    '11': 'RO',
    '12': 'AC',
    '13': 'AM',
    '14': 'RR',
    '15': 'PA',
    '16': 'AP',
    '17': 'TO',
    '21': 'MA',
    '22': 'PI',
    '23': 'CE',
    '24': 'RN',
    '25': 'PB',
    '26': 'PE',
    '27': 'AL',
    '28': 'SE',
    '29': 'BA',
    '31': 'MG',
    '32': 'ES',
    '33': 'RJ',
    '35': 'SP',
    '41': 'PR',
    '42': 'SC',
    '43': 'RS',
    '50': 'MS',
    '51': 'MT',
    '52': 'GO',
    '53': 'DF',
};

/**
 * The document models whose access key has this layout, with their name, short identifier
 * and the size of the numeric code: 8 (cNF after tpEmis), 7 (nSiteAutoriz, then the code) or
 * 6 (DC-e: tpEmit, nSiteAutoriz, then the code).
 */
const MODELS: Readonly<Record<string, readonly [string, string, number]>> = {
    '55': ['NF-e', 'nfe', 8],
    '57': ['CT-e', 'cte', 8],
    '58': ['MDF-e', 'mdfe', 8],
    '62': ['NFCom', 'nfcom', 7],
    '63': ['BP-e', 'bpe', 8],
    '64': ['GTV-e', 'gtve', 8],
    '65': ['NFC-e', 'nfce', 8],
    '66': ['NF3e', 'nf3e', 7],
    '67': ['CT-e OS', 'cteos', 8],
    '75': ['NFAg', 'nfag', 7],
    '76': ['NFGas', 'nfgas', 7],
    '99': ['DC-e', 'dce', 6],
};

/**
 * Length of `value` in UTF-8 bytes. PHP's strlen() counts bytes, so counting the same
 * way here keeps the reason identical in both languages for input with non-ASCII
 * characters (for ASCII input it is the plain string length).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Module 11 check digit over the first 43 characters, each valued at its ASCII code minus
 * 48 (digits are 0 to 9, letters A to Z 17 to 42): weights 2 to 9 from the rightmost
 * character, starting again at 2; 0 when the remainder is 0 or 1, else 11 minus it.
 */
function checkDigit(chars: string): number {
    let sum = 0;
    for (let i = chars.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
        sum += (chars.charCodeAt(i) - 48) * w;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
}

/**
 * Validates, formats, decodes and generates the 44-character access key (chave de acesso)
 * of NF-e, NFC-e, CT-e, CT-e OS, MDF-e, BP-e, GTV-e, NF3e, NFCom, NFAg, NFGas and DC-e.
 *
 * Checks the length, the characters (letters only in the 12 first positions of the issuer's
 * CNPJ, as the alphanumeric CNPJ allows), the state, the month, the model, the check digit
 * (module 11) and the issuer's CNPJ (through `@capibr/cnpj`) or CPF (through `@capibr/cpf`).
 */
export class ChaveNfe extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'chave-nfe';
    }

    /**
     * Generates a valid access key.
     *
     * @param model The model code (`55`, NF-e, by default).
     * @param formatted When true, returns the key in groups of 4 characters.
     * @param alphanumeric When true, the issuer is an alphanumeric CNPJ.
     * @throws {RangeError} When `model` is not one of the known models.
     */
    static generate(model = '55', formatted = false, alphanumeric = false): string {
        if (!Object.hasOwn(MODELS, model)) {
            throw new RangeError(`Unknown model: ${model}`);
        }
        const ufs = Object.keys(UFS);
        const body =
            (ufs[randomInt(0, ufs.length - 1)] as string) +
            randomDigits(2) +
            String(randomInt(1, 12)).padStart(2, '0') +
            Cnpj.generate(false, alphanumeric) +
            model +
            randomDigits(21);
        const key = body + checkDigit(body);
        return formatted ? new ChaveNfe(key).format() : key;
    }

    /**
     * The key keeps letters (alphanumeric CNPJ), so it cannot strip to digits only: removes
     * the separators (ASCII whitespace, '.', '/' and '-') and uppercases ASCII letters. Any
     * other character is kept so that validation reports it as invalid_format.
     */
    protected sanitize(value: string): string {
        return value.replace(/[\t\n\v\f\r ./-]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        // 44 characters, counted in UTF-8 bytes as PHP does.
        if (byteLength(value) !== 44) {
            return ReasonCode.WrongLength;
        }
        // Positions 7 to 18 (the CNPJ body) may hold letters; every other position is a digit.
        // The value has 44 bytes, so a match of these 44 ASCII characters covers all of it.
        if (!/\d{6}[0-9A-Z]{12}\d{26}/.test(value)) {
            return ReasonCode.InvalidFormat;
        }
        if (!Object.hasOwn(UFS, value.slice(0, 2))) {
            return ReasonCode.UnknownUf;
        }
        const month = Number(value.slice(4, 6));
        if (month < 1 || month > 12 || !Object.hasOwn(MODELS, value.slice(20, 22))) {
            return ReasonCode.InvalidFormat;
        }
        if (String(checkDigit(value.slice(0, 43))) !== value[43]) {
            return ReasonCode.BadCheckDigit;
        }
        return ChaveNfe.issuerType(value) === null ? ReasonCode.BadCheckDigit : null;
    }

    /**
     * `cnpj` when positions 7 to 20 are a valid CNPJ, `cpf` when they are 000 followed by a
     * valid CPF (the MOC fills a CPF with zeros on the left), else null.
     */
    private static issuerType(value: string): 'cnpj' | 'cpf' | null {
        const issuer = value.slice(6, 20);
        if (new Cnpj(issuer).isValid()) {
            return 'cnpj';
        }
        return issuer.startsWith('000') && new Cpf(issuer.slice(3)).isValid() ? 'cpf' : null;
    }

    /** The decoded fields of a valid key, or null. The allow and deny lists are not consulted. */
    parse(): ChaveNfeInfo | null {
        if (this.doValidate() !== null) {
            return null;
        }
        const value = this.sanitize(this._raw);
        const issuerType = ChaveNfe.issuerType(value) as 'cnpj' | 'cpf';
        const model = value.slice(20, 22);
        const [modelName, modelType, codeSize] = MODELS[model] as readonly [string, string, number];

        return {
            uf: UFS[value.slice(0, 2)] as string,
            ufCode: value.slice(0, 2),
            year: 2000 + Number(value.slice(2, 4)),
            month: Number(value.slice(4, 6)),
            issuer: value.slice(issuerType === 'cnpj' ? 6 : 9, 20),
            issuerType,
            model,
            modelName,
            modelType,
            series: value.slice(22, 25),
            number: value.slice(25, 34),
            emissionType: value[34] as string,
            site: codeSize < 8 ? (value[codeSize === 7 ? 35 : 36] as string) : null,
            issuerKind: codeSize === 6 ? (value[35] as string) : null,
            numericCode: value.slice(43 - codeSize, 43),
            checkDigit: value[43] as string,
        };
    }

    /** The state, the model (`nfe`, `cte` and so on) and whether the issuer's CNPJ has letters. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({
            uf: UFS[normalized.slice(0, 2)] as string,
            type: (MODELS[normalized.slice(20, 22)] as readonly [string, string, number])[1],
            isAlphanumeric: /[A-Z]/.test(normalized),
        });
    }

    /** Groups of 4 characters separated by spaces, as the DANFE prints the key. */
    protected mask(stripped: string): string {
        return /^[0-9A-Z]{44}$/.test(stripped)
            ? (stripped.match(/.{4}/g) as string[]).join(' ')
            : stripped;
    }
}
