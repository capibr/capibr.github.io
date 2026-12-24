import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** As duas famílias de boleto: cobrança bancária e arrecadação (concessionárias e tributos). */
export type BoletoType = 'bank' | 'collection';

/** Tudo o que o próprio número diz de um boleto válido. */
export interface BoletoInfo {
    /**
     * `bank` (cobrança bancária) ou `collection` (concessionárias, tributos e outros
     * convênios).
     */
    readonly type: BoletoType;
    /** O código de barras de 44 dígitos. */
    readonly barcode: string;
    /** A linha digitável, só dígitos: 47 dígitos (bancário) ou 48 (arrecadação). */
    readonly digitableLine: string;
    /**
     * Bancário: o código do banco, 3 dígitos (posições 1 a 3 do código de barras). `null` na
     * arrecadação.
     */
    readonly bankCode: string | null;
    /**
     * Bancário: o código da moeda (posição 4): `'9'` é o real e `'0'`, outra moeda; nenhum outro
     * é válido. `null` na arrecadação.
     */
    readonly currencyCode: string | null;
    /** Bancário: o fator de vencimento (posições 6 a 9). `null` na arrecadação. */
    readonly dueFactor: number | null;
    /**
     * Bancário: a data de vencimento (AAAA-MM-DD) do fator no ciclo que começou em
     * 2025-02-22; `null` quando o fator é menor que 1000 (0000 indica sem vencimento) e na
     * arrecadação.
     */
    readonly dueDate: string | null;
    /**
     * O valor em centavos: posições 10 a 19 no bancário; na arrecadação, posições 5 a 15
     * quando o identificador de valor é 6 ou 8 (valor em reais), senão `null`.
     */
    readonly amountInCents: number | null;
    /** Arrecadação: o segmento (posição 2). `null` no bancário. */
    readonly segment: number | null;
    /** Arrecadação: o nome do segmento como a FEBRABAN o lista. `null` no bancário. */
    readonly segmentName: string | null;
    /** Arrecadação: o identificador de valor (posição 3: 6, 7, 8 ou 9). `null` no bancário. */
    readonly valueIdentifier: number | null;
    /** Bancário: o campo livre do banco (posições 20 a 44). `null` na arrecadação. */
    readonly freeField: string | null;
}

/** Códigos de segmento da arrecadação na FEBRABAN (posição 2) e seus nomes. */
const SEGMENTS: Readonly<Record<string, string>> = {
    '1': 'Prefeituras',
    '2': 'Saneamento',
    '3': 'Energia Elétrica e Gás',
    '4': 'Telecomunicações',
    '5': 'Órgãos Governamentais',
    '6': 'Carnes e Assemelhados ou demais',
    '7': 'Multas de trânsito',
    '9': 'Uso exclusivo do banco',
};

/** Os códigos de segmento que a FEBRABAN define (0 e 8 não são definidos). */
const SEGMENT_CODES = '12345679';

/** Identificadores de valor (posição 3): 6 e 7 usam módulo 10, 8 e 9 usam módulo 11. */
const VALUE_IDENTIFIERS = '6789';

/**
 * Os códigos de moeda (posição 4) do bancário na FEBRABAN: 9 é o real e 0 é outra moeda (com o
 * valor em outra moeda, ou sem valor). Os demais dígitos não são definidos.
 */
const BANK_CURRENCIES = '90';

/**
 * Primeiros dígitos que o gerador sorteia para o código do banco: qualquer um menos 8, que marca a
 * arrecadação.
 */
const BANK_FIRST_DIGITS = '012345679';

/** Dia 1000 do ciclo do fator de vencimento que começou em 2025-02-22, em milissegundos UTC. */
const FACTOR_BASE = Date.UTC(2025, 1, 22);
const DAY_MS = 86_400_000;

/**
 * Dígito verificador de módulo 10: pesos 2, 1, 2, 1, ... a partir do dígito mais à
 * direita, somando os algarismos de cada produto, e 10 menos o resto da soma por 10
 * (0 quando o resto é 0).
 */
function mod10(digits: string): number {
    let sum = 0;
    for (let i = digits.length - 1, w = 2; i >= 0; i--, w = 3 - w) {
        const product = Number(digits[i]) * w;
        sum += product > 9 ? product - 9 : product;
    }
    const rest = sum % 10;
    return rest === 0 ? 0 : 10 - rest;
}

/**
 * Soma ponderada do módulo 11: pesos 2, 3, ..., 9 a partir do dígito mais à direita, recomeçando em
 * 2.
 */
function sum11(digits: string): number {
    let sum = 0;
    for (let i = digits.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
        sum += Number(digits[i]) * w;
    }
    return sum % 11;
}

/** Módulo 11 da arrecadação: 11 menos o resto, 0 quando o resto é 0 ou 1. */
function mod11Collection(digits: string): number {
    const rest = sum11(digits);
    return rest < 2 ? 0 : 11 - rest;
}

/**
 * Módulo 11 do bancário (dígito verificador geral): 11 menos o resto, 1 quando isso dá 0, 10 ou 11.
 */
function mod11Bank(digits: string): number {
    const rest = sum11(digits);
    return rest < 2 ? 1 : 11 - rest;
}

/**
 * Valida, converte e decodifica boletos.
 *
 * Bancário (cobrança bancária, Carta-Circular 2.926 do Banco Central): código de barras de
 * 44 dígitos ou linha digitável de 47 dígitos, com o código da moeda 9 (real) ou 0 (outra
 * moeda) na posição 4, três dígitos verificadores de campo em módulo 10 e um dígito
 * verificador geral em módulo 11. Arrecadação (leiaute de
 * arrecadação da FEBRABAN): código de barras de 44 dígitos começando com 8 ou linha
 * digitável de 48 dígitos, com dígitos verificadores em módulo 10 ou 11 conforme o
 * identificador de valor.
 */
export class Boleto extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'boleto';
    }

    /**
     * Gera um boleto válido e devolve a linha digitável.
     *
     * @param type `bank` (47 dígitos, o padrão) ou `collection` (48 dígitos).
     * @param formatted Quando `true`, devolve a linha com os separadores.
     * @throws {RangeError} Quando `type` não é um dos dois valores de {@link BoletoType}.
     */
    static generate(type: BoletoType = 'bank', formatted = false): string {
        let barcode: string;
        if (type === 'bank') {
            const bank = BANK_FIRST_DIGITS[randomInt(0, BANK_FIRST_DIGITS.length - 1)] as string;
            const rest = randomDigits(3, bank) + '9';
            const tail = String(randomInt(1000, 9999)) + randomDigits(35);
            barcode = rest + mod11Bank(rest + tail) + tail;
        } else if (type === 'collection') {
            const head =
                '8' +
                SEGMENT_CODES[randomInt(0, SEGMENT_CODES.length - 1)] +
                VALUE_IDENTIFIERS[randomInt(0, VALUE_IDENTIFIERS.length - 1)];
            const tail = randomDigits(40);
            barcode = head + Boleto.collectionCheckDigit(head + tail) + tail;
        } else {
            throw new RangeError(`Unknown boleto type: ${String(type)}`);
        }
        const line = Boleto.lineOf(barcode);
        return formatted ? new Boleto(line).format() : line;
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);
        const length = value.length;

        if (length !== 44 && length !== 47 && length !== 48) {
            return ReasonCode.WrongLength;
        }
        if (Boleto.typeOf(value) === 'collection') {
            // Uma linha digitável de 47 dígitos só existe no bancário, e o código de banco nunca
            // usa o 8 que identifica a arrecadação, então essa linha não vira código de barras.
            if (
                length === 47 ||
                value[0] !== '8' ||
                !SEGMENT_CODES.includes(value[1] as string) ||
                !VALUE_IDENTIFIERS.includes(value[2] as string)
            ) {
                return ReasonCode.InvalidFormat;
            }
            if (length === 48) {
                for (let i = 0; i < 48; i += 12) {
                    const field = value.slice(i, i + 11);
                    if (String(Boleto.fieldCheckDigit(value, field)) !== value[i + 11]) {
                        return ReasonCode.BadCheckDigit;
                    }
                }
            }
        } else if (!BANK_CURRENCIES.includes(value[3] as string)) {
            // A posição 4 do código de barras (e da linha digitável) é o código da moeda.
            return ReasonCode.InvalidFormat;
        } else if (length === 47) {
            for (const [start, end] of [
                [0, 9],
                [10, 20],
                [21, 31],
            ] as const) {
                if (String(mod10(value.slice(start, end))) !== value[end]) {
                    return ReasonCode.BadCheckDigit;
                }
            }
        }

        return Boleto.generalCheckDigitOk(Boleto.barcodeOf(value))
            ? null
            : ReasonCode.BadCheckDigit;
    }

    /**
     * A família do boleto: um valor que começa com 8 (o identificador de produto da
     * arrecadação na FEBRABAN) ou tem 48 dígitos é arrecadação; qualquer outro é bancário.
     */
    private static typeOf(value: string): BoletoType {
        return value[0] === '8' || value.length === 48 ? 'collection' : 'bank';
    }

    /** Módulo 10 para os identificadores de valor 6 e 7, módulo 11 para 8 e 9. */
    private static fieldCheckDigit(value: string, field: string): number {
        return value[2] === '6' || value[2] === '7' ? mod10(field) : mod11Collection(field);
    }

    /**
     * O dígito verificador geral de um código de barras de arrecadação, sobre os outros 43 dígitos.
     */
    private static collectionCheckDigit(digits: string): number {
        return Boleto.fieldCheckDigit(digits, digits);
    }

    /** Se o dígito verificador geral de um código de barras de 44 dígitos confere. */
    private static generalCheckDigitOk(barcode: string): boolean {
        if (barcode[0] === '8') {
            const rest = barcode.slice(0, 3) + barcode.slice(4);
            return String(Boleto.collectionCheckDigit(rest)) === barcode[3];
        }
        return String(mod11Bank(barcode.slice(0, 4) + barcode.slice(5))) === barcode[4];
    }

    /**
     * O código de barras de 44 dígitos de um código de barras ou de uma linha digitável (47 ou 48
     * dígitos).
     */
    private static barcodeOf(value: string): string {
        if (value.length === 47) {
            return (
                value.slice(0, 4) +
                value.slice(32) +
                value.slice(4, 9) +
                value.slice(10, 20) +
                value.slice(21, 31)
            );
        }
        if (value.length === 48) {
            return (
                value.slice(0, 11) + value.slice(12, 23) + value.slice(24, 35) + value.slice(36, 47)
            );
        }
        return value;
    }

    /** A linha digitável (só dígitos) de um código de barras válido de 44 dígitos. */
    private static lineOf(barcode: string): string {
        if (barcode[0] === '8') {
            let line = '';
            for (let i = 0; i < 44; i += 11) {
                const field = barcode.slice(i, i + 11);
                line += field + Boleto.fieldCheckDigit(barcode, field);
            }
            return line;
        }
        const field1 = barcode.slice(0, 4) + barcode.slice(19, 24);
        const field2 = barcode.slice(24, 34);
        const field3 = barcode.slice(34);
        return (
            field1 +
            mod10(field1) +
            field2 +
            mod10(field2) +
            field3 +
            mod10(field3) +
            barcode.slice(4, 19)
        );
    }

    /**
     * Decodifica o boleto: tipo, código de barras, linha digitável, banco, vencimento, valor e
     * segmento. Devolve `null` quando o valor não é um boleto válido. As listas de permissão e
     * de bloqueio não são consultadas: o método lê o próprio número.
     */
    parse(): BoletoInfo | null {
        if (this.doValidate() !== null) {
            return null;
        }
        const barcode = Boleto.barcodeOf(this.sanitize(this._raw));
        const digitableLine = Boleto.lineOf(barcode);

        if (barcode[0] === '8') {
            const identifier = Number(barcode[2]);
            return {
                type: 'collection',
                barcode,
                digitableLine,
                bankCode: null,
                currencyCode: null,
                dueFactor: null,
                dueDate: null,
                amountInCents: identifier % 2 === 0 ? Number(barcode.slice(4, 15)) : null,
                segment: Number(barcode[1]),
                segmentName: SEGMENTS[barcode[1] as string] as string,
                valueIdentifier: identifier,
                freeField: null,
            };
        }

        const dueFactor = Number(barcode.slice(5, 9));
        return {
            type: 'bank',
            barcode,
            digitableLine,
            bankCode: barcode.slice(0, 3),
            currencyCode: barcode[3] as string,
            dueFactor,
            dueDate:
                dueFactor < 1000
                    ? null
                    : new Date(FACTOR_BASE + (dueFactor - 1000) * DAY_MS)
                          .toISOString()
                          .slice(0, 10),
            amountInCents: Number(barcode.slice(9, 19)),
            segment: null,
            segmentName: null,
            valueIdentifier: null,
            freeField: barcode.slice(19),
        };
    }

    /** O código de barras de 44 dígitos, ou `null` quando o valor não é um boleto válido. */
    toBarcode(): string | null {
        return this.parse()?.barcode ?? null;
    }

    /** A linha digitável (só dígitos), ou `null` quando o valor não é um boleto válido. */
    toDigitableLine(): string | null {
        return this.parse()?.digitableLine ?? null;
    }

    /** A família do boleto. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ type: Boleto.typeOf(normalized) });
    }

    /**
     * Máscaras da linha digitável: `00000.00000 00000.000000 00000.000000 0 00000000000000`
     * (bancário, 47 dígitos) e `00000000000-0 00000000000-0 00000000000-0 00000000000-0`
     * (arrecadação, 48 dígitos). O código de barras (44 dígitos) não tem máscara.
     */
    protected mask(stripped: string): string {
        return stripped
            .replace(
                /^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/,
                '$1.$2 $3.$4 $5.$6 $7 $8',
            )
            .replace(
                /^(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)$/,
                '$1-$2 $3-$4 $5-$6 $7-$8',
            );
    }
}
