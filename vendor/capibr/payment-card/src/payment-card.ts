import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/**
 * Detecção da bandeira pelo BIN, avaliada em ordem. Elo e Hipercard vêm antes de Visa,
 * Mastercard e Amex porque as faixas delas começam com 4, 5 ou 6 e ficariam encobertas.
 * Cada entrada é [bandeira, padrões sobre os dígitos]. Os padrões só veem um número já
 * validado (8 dígitos ou mais), então cada faixa é escrita com o mínimo de dígitos que a
 * distingue: '509' vale por 509000-509999 e '2[3-6]' por 2300-2699.
 */
const BRAND_RULES: ReadonlyArray<readonly [string, readonly RegExp[]]> = [
    [
        'elo',
        [
            /^(401178|401179|431274|438935|451416|457393|457631|457632|504175)/,
            /^(627780|636297|636368)/,
            /^(506699|5067[0-6]\d|50677[0-8])/,
            /^509/,
            /^(65003[1-3]|65003[5-9]|6500[45]\d)/,
            /^(65040[5-9]|6504[1-3]\d|65048[5-9]|65049\d|6505[0-2]\d|65053[0-8])/,
            /^(65054[1-9]|6505[5-8]\d|65059[0-8]|6507[0-6]\d|65077[0-8]|65081[0-9]|6508[2-8]\d)/,
            /^(65165[2-9]|6516[6-7]\d|65500\d|6550[1-4]\d|65505[0-8])/,
        ],
    ],
    ['hipercard', [/^(384100|384140|384160|606282|637095|637568|637599|637609|637612)/]],
    ['amex', [/^3[47]/]],
    ['visa', [/^4/]],
    ['mastercard', [/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]|27[01]\d|2720)/]],
];

/** Valor dobrado de cada dígito no Luhn: 2 x d, menos 9 quando passa de 9. */
const DOUBLED: readonly number[] = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9];

/** Bandeiras que {@link PaymentCard.generate} sabe gerar. */
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'elo' | 'hipercard';

/**
 * Layout de geração por bandeira: os prefixos de BIN e o tamanho total. Os prefixos são
 * escolhidos para que as regras de BIN acima sempre detectem a bandeira pretendida
 * (nenhum prefixo Visa cai numa faixa Elo e nenhum prefixo é um único dígito repetido).
 */
const GENERATE_BRANDS: Readonly<Record<CardBrand, { prefixes: string[]; length: number }>> = {
    visa: { prefixes: ['47', '48', '49'], length: 16 },
    mastercard: { prefixes: ['51', '52', '53', '54'], length: 16 },
    amex: { prefixes: ['34', '37'], length: 15 },
    elo: { prefixes: ['636368', '504175', '627780'], length: 16 },
    hipercard: { prefixes: ['606282', '637095'], length: 16 },
};

/**
 * Valida números de cartão de pagamento (PAN) com o algoritmo de Luhn (módulo 10,
 * ISO/IEC 7812).
 *
 * A validação é só de integridade: prova que o número é bem formado e passa no dígito
 * verificador, não que o cartão existe, está ativo ou foi emitido. `meta.brand` é uma
 * heurística de BIN de melhor esforço, que pode ficar desatualizada quando os emissores
 * mudam as faixas; não use para autorização.
 */
export class PaymentCard extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'payment-card';
    }

    /**
     * Gera um número de cartão de teste que passa no Luhn e cujo BIN é detectado como `brand`.
     * Só para dados de teste: não é um cartão real.
     *
     * @param brand Um dos valores de {@link CardBrand}; Visa por padrão.
     * @param formatted Quando `true`, devolve o número agrupado como vem impresso no cartão.
     * @throws {RangeError} Quando `brand` não é um dos valores de {@link CardBrand}.
     */
    static generate(brand: CardBrand = 'visa', formatted = false): string {
        if (!Object.hasOwn(GENERATE_BRANDS, brand)) {
            throw new RangeError(`Unknown card brand: ${String(brand)}`);
        }

        const { prefixes, length } = GENERATE_BRANDS[brand];
        const body = randomDigits(length - 1, prefixes[randomInt(0, prefixes.length - 1)]);
        const value = body + PaymentCard.luhnDigit(body);

        return formatted ? new PaymentCard(value).format() : value;
    }

    /** O dígito verificador que faz `body` seguido dele passar no Luhn. */
    private static luhnDigit(body: string): number {
        return (10 - (PaymentCard.luhnSum(body, true) % 10)) % 10;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // A ISO/IEC 7812 admite de 8 a 19 dígitos.
        if (digits.length < 8 || digits.length > 19) {
            return ReasonCode.WrongLength;
        }

        // Um dígito repetido (só zeros, por exemplo) pode passar no Luhn, mas nunca é um PAN
        // real, como nos outros validadores de documento.
        if (/^(\d)\1*$/.test(digits)) {
            return ReasonCode.KnownInvalid;
        }

        return PaymentCard.luhnSum(digits, false) % 10 === 0 ? null : ReasonCode.BadCheckDigit;
    }

    /**
     * Soma ponderada do Luhn a partir do dígito mais à direita, dobrando um dígito sim, outro
     * não (um dígito dobrado acima de 9 perde 9, veja {@link DOUBLED}). `doubleFirst` é `true`
     * quando o dígito verificador ainda não faz parte de `digits`, e então o dígito mais à
     * direita é o primeiro dobrado.
     */
    private static luhnSum(digits: string, doubleFirst: boolean): number {
        let sum = 0;
        let double = doubleFirst;
        for (let i = digits.length - 1; i >= 0; i--) {
            const d = Number(digits[i]);
            sum += double ? (DOUBLED[d] as number) : d;
            double = !double;
        }
        return sum;
    }

    /**
     * Agrupa os dígitos como vêm impressos no cartão: 4-6-5 para o American Express de 15
     * dígitos (34, 37), 4-6-4 para o Diners Club de 14 dígitos (30, 36, 38) e grupos de quatro
     * para qualquer outro de 12 a 19 dígitos. Valores mais curtos ou mais longos voltam sem
     * alteração.
     */
    protected mask(stripped: string): string {
        if (/^(?:3[47]\d{13}|3[068]\d{12})$/.test(stripped)) {
            return `${stripped.slice(0, 4)} ${stripped.slice(4, 10)} ${stripped.slice(10)}`;
        }

        if (/^\d{12,19}$/.test(stripped)) {
            return (stripped.match(/\d{1,4}/g) as string[]).join(' ');
        }

        return stripped;
    }

    /** Bandeira deduzida do BIN, por melhor esforço; `null` quando nenhuma regra casa. */
    protected extractMeta(normalized: string): DocumentMeta {
        for (const [brand, patterns] of BRAND_RULES) {
            for (const pattern of patterns) {
                if (pattern.test(normalized)) {
                    return documentMeta({ brand });
                }
            }
        }
        return documentMeta({});
    }
}
