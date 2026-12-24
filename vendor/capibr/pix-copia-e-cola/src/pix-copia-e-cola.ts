import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Pix, type PixKeyType } from '@capibr/pix';

/** O BR Code estático traz a chave PIX; o dinâmico traz a URL de um payload. */
export type BrCodeType = 'static' | 'dynamic';

/** Os campos de um PIX copia e cola (BR Code) válido. */
export interface PixCopiaEColaInfo {
    /** `static` (uma chave PIX, campo 26-01) ou `dynamic` (uma URL de payload, campo 26-25). */
    readonly type: BrCodeType;
    /** Campo 01, Point of Initiation Method: `11` (estático), `12` (uso único) ou `null`. */
    readonly pointOfInitiationMethod: string | null;
    /** Campo 26-01, a chave PIX, ou `null` quando o código não tem chave. */
    readonly key: string | null;
    /** O tipo da chave (`cpf`, `cnpj`, `email`, `phone` ou `evp`), ou `null`. */
    readonly keyType: PixKeyType | null;
    /** Campo 26-25, a URL do payload sem o protocolo, ou `null`. */
    readonly url: string | null;
    /** Campo 26-02, o texto livre para o pagador, ou `null`. */
    readonly additionalInfo: string | null;
    /** Campo 26-03, o ISPB do facilitador de saque (Pix Saque), ou `null`. */
    readonly fss: string | null;
    /** Campo 52, Merchant Category Code (`0000` quando não informado). */
    readonly merchantCategoryCode: string;
    /** Campo 53, Transaction Currency (`986`, o real). */
    readonly transactionCurrency: string;
    /** Campo 54, Transaction Amount como está escrito no código (`100.50`), ou `null`. */
    readonly amount: string | null;
    /** Campo 58, Country Code (`BR`). */
    readonly countryCode: string;
    /** Campo 59, Merchant Name (o recebedor). */
    readonly merchantName: string;
    /** Campo 60, Merchant City. */
    readonly merchantCity: string;
    /** Campo 61, Postal Code, ou `null`. */
    readonly postalCode: string | null;
    /**
     * Campo 62-05, o identificador da transação, ou `null` quando ausente ou `***` (sem
     * identificador).
     */
    readonly txid: string | null;
    /** Campo 63, o CRC16 como está escrito no código. */
    readonly crc: string;
}

/** Os campos que {@link PixCopiaECola.build} escreve num BR Code estático. */
export interface PixCopiaEColaOptions {
    /** A chave PIX (CPF, CNPJ, e-mail, telefone em E.164 ou chave aleatória), como está no DICT. */
    readonly key: string;
    /** O nome do recebedor, de 1 a 25 caracteres. */
    readonly merchantName: string;
    /** A cidade do recebedor, de 1 a 15 caracteres. */
    readonly merchantCity: string;
    /** O valor em centavos (um inteiro positivo); se omitido, o pagador digita o valor. */
    readonly amountInCents?: number;
    /**
     * O identificador da transação: de 1 a 25 letras e dígitos, ou `***` (o padrão, sem
     * identificador).
     */
    readonly txid?: string;
    /** Texto livre exibido ao pagador (campo 26-02). */
    readonly additionalInfo?: string;
    /** O CEP do recebedor (campo 61). */
    readonly postalCode?: string;
    /** Merchant Category Code, 4 dígitos (`0000`, o padrão, quando não informado). */
    readonly merchantCategoryCode?: string;
    /** Quando `true`, escreve o campo 01 como `12`: o código paga uma única vez. */
    readonly unique?: boolean;
}

/** O GUI do arranjo PIX num template Merchant Account Information. */
const GUI = 'br.gov.bcb.pix';
/**
 * O que o trim() do PHP remove: espaço, tabulação, quebra de linha, retorno de carro, NUL e
 * tabulação vertical.
 */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);
/**
 * Objetos raiz que todo BR Code PIX traz além do 00 (o primeiro), do 63 (o último) e do MAI do PIX.
 */
const MANDATORY = ['52', '53', '58', '59', '60', '62'];
/** Tamanho máximo de cada objeto raiz (tabelas do EMV QRCPS e do Manual do BR Code). */
const ROOT_MAX: Readonly<Record<string, number>> = { '54': 13, '59': 25, '60': 15 };
/** Tamanho fixo de cada objeto raiz que tem um. */
const ROOT_FIXED: Readonly<Record<string, number>> = {
    '00': 2,
    '01': 2,
    '52': 4,
    '53': 3,
    '58': 2,
    '63': 4,
};

/** Um objeto de dados: o ID de dois dígitos e o valor. */
type DataObject = readonly [string, string];

/**
 * Divide `value` em objetos de ID, tamanho e valor (TLV do EMV): um ID de dois dígitos, um
 * tamanho de dois dígitos de 01 a 99 contado em caracteres e depois o valor. `null` quando
 * não dá para dividir.
 */
function parseTlv(value: string): DataObject[] | null {
    const chars = Array.from(value);
    const objects: DataObject[] = [];
    let i = 0;
    while (i < chars.length) {
        // No máximo 4 caracteres: o ID e o tamanho, todos dígitos.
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

/** Quantidade de caracteres (pontos de código Unicode) de `value`. */
function charLength(value: string): number {
    return Array.from(value).length;
}

/** Um objeto de dados escrito como ID, tamanho de dois dígitos e valor. */
function tlv(id: string, value: string): string {
    const length = charLength(value);
    if (length < 1 || length > 99) {
        throw new RangeError(`Field ${id} must have 1 to 99 characters`);
    }
    return id + String(length).padStart(2, '0') + value;
}

/**
 * CRC16-CCITT-FALSE (polinômio 0x1021, valor inicial 0xFFFF) sobre os bytes UTF-8 de
 * `text`, em 4 dígitos hexadecimais maiúsculos.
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

/** Os objetos lidos de um BR Code bem formado. */
interface Parsed {
    readonly root: ReadonlyMap<string, string>;
    readonly mai: ReadonlyMap<string, string>;
    readonly additional: ReadonlyMap<string, string>;
}

/**
 * Lê, valida e monta o PIX copia e cola: o texto do BR Code (EMV QRCPS Merchant-Presented
 * Mode, como o Banco Central o adota para o PIX) que o pagador cola no app do banco.
 *
 * A validação confere a estrutura (objetos de ID, tamanho e valor, 00 primeiro e 63 por
 * último, nenhum objeto repetido), os objetos obrigatórios, o Merchant Account Information
 * do PIX (GUI `br.gov.bcb.pix` com uma chave ou uma URL), o tamanho e o conteúdo de cada
 * objeto conhecido, a chave PIX (por meio de `@capibr/pix`) e o CRC16. Funciona offline:
 * não busca o payload de um código dinâmico nem consulta a chave no DICT.
 */
export class PixCopiaECola extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pix-copia-e-cola';
    }

    /**
     * Monta um BR Code estático (PIX copia e cola) a partir dos campos.
     *
     * @throws {RangeError} Quando um campo não cabe no BR Code: um valor que não é um inteiro
     *   positivo de centavos, um campo com mais de 99 caracteres ou um código que não
     *   validaria (uma chave inválida, um nome com mais de 25 caracteres, uma cidade com mais
     *   de 15, um txid com caracteres que não são letras e dígitos e assim por diante).
     */
    static build(options: PixCopiaEColaOptions): string {
        const amount = options.amountInCents;
        if (amount !== undefined && (!Number.isSafeInteger(amount) || amount < 1)) {
            throw new RangeError('amountInCents must be a positive integer');
        }
        const mai =
            tlv('00', GUI) +
            tlv('01', options.key) +
            (options.additionalInfo === undefined ? '' : tlv('02', options.additionalInfo));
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
     * Gera um BR Code estático válido para dados de teste: uma chave gerada do tipo dado (uma
     * chave aleatória por padrão), um recebedor fictício, um valor aleatório e um txid aleatório.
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
     * O BR Code é texto: o valor fica como foi digitado, sem os caracteres das pontas que o
     * trim() do PHP remove (espaço, tabulação, quebra de linha, retorno de carro, NUL e
     * tabulação vertical), para que todas as linguagens aparem do mesmo jeito.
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
     * Divide o código em objetos e acha o template do PIX. `null` quando o texto não é Unicode,
     * não se divide em objetos, repete um objeto raiz, não começa com 00 ou não termina com 63,
     * não tem um objeto obrigatório, tem um template que não se divide ou não tem template do PIX.
     */
    private static structure(value: string): Parsed | null {
        // Um surrogate isolado torna a string um texto não Unicode (no PHP, UTF-8 inválido).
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

    /**
     * `true` quando um objeto presente em `objects` desrespeita o tamanho dele em `fixed` ou `max`.
     */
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

        // Os limites do manual para a chave (77), o additionalInfo (72) e a URL (77) não precisam de
        // verificação própria: são o que o template de 99 caracteres deixa ao lado do GUI de 14.
        if (
            PixCopiaECola.badLength(root, ROOT_FIXED, ROOT_MAX) ||
            PixCopiaECola.badLength(mai, { '03': 8 }, {}) ||
            PixCopiaECola.badLength(additional, {}, { '05': 25 })
        ) {
            return ReasonCode.WrongLength;
        }

        // Uma URL ausente vale '' (uma presente tem ao menos 1 caractere), um fss ausente vale '' e
        // um txid ausente vale '***' (sem identificador), para que cada verificação abaixo leia um
        // só valor.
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

    /**
     * Os campos lidos de um código válido, ou `null`. As listas de permissão e de bloqueio não são
     * consultadas.
     */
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
            additionalInfo: mai.get('02') ?? null,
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

    /** Se o código é estático ou dinâmico e o tipo da chave PIX. */
    protected extractMeta(): DocumentMeta {
        const info = this.parse() as PixCopiaEColaInfo;
        return documentMeta({ type: info.type, keyType: info.keyType });
    }
}
