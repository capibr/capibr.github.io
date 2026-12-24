import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Caracteres do corpo do CNPJ alfanumérico, na ordem em que o gerador os sorteia. */
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Tamanho de `value` em bytes UTF-8. O strlen() do PHP conta bytes; contar do mesmo
 * jeito aqui mantém o motivo igual nas linguagens quando a entrada tem caracteres fora
 * do ASCII (com entrada ASCII é o próprio tamanho da string).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Valida números de CNPJ (Cadastro Nacional da Pessoa Jurídica).
 *
 * Aceita o CNPJ numérico e o CNPJ alfanumérico que a Receita Federal emite a partir de
 * julho de 2026: as 12 primeiras posições podem ser dígitos ou letras A-Z e as duas
 * últimas (os dígitos verificadores) são sempre dígitos. Os dois usam o mesmo módulo 11,
 * com cada caractere valendo o seu código ASCII menos 48 ('0'-'9' valem 0-9, 'A'-'Z'
 * valem 17-42).
 */
export class Cnpj extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cnpj';
    }

    /**
     * Gera um CNPJ válido.
     *
     * @param formatted Quando `true`, devolve a forma com máscara (00.000.000/0000-00).
     * @param alphanumeric Quando `true`, as 12 primeiras posições são sorteadas entre 0-9 e
     *   A-Z e têm ao menos uma letra; senão, são só dígitos.
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(formatted = false, alphanumeric = false): string {
        let base: string;
        do {
            base = alphanumeric ? Cnpj.randomBody() : randomDigits(12);
        } while (alphanumeric ? !/[A-Z]/.test(base) : Cnpj.isRepeated(base));

        const dv1 = Cnpj.checkDigit(base);
        const value = base + dv1 + Cnpj.checkDigit(base + dv1);

        return formatted ? new Cnpj(value).format() : value;
    }

    /** Doze caracteres sorteados entre 0-9 e A-Z. */
    private static randomBody(): string {
        let body = '';
        for (let i = 0; i < 12; i++) {
            body += ALPHABET[randomInt(0, ALPHABET.length - 1)];
        }
        return body;
    }

    /**
     * Dígito verificador de módulo 11 sobre `chars`. Os pesos vão de 2 a 9 a partir do
     * caractere mais à direita e recomeçam em 2 (no DV1, sobre 12 caracteres:
     * 5 4 3 2 9 8 7 6 5 4 3 2). Resto menor que 2 dá 0; senão, 11 menos o resto.
     */
    private static checkDigit(chars: string): number {
        let sum = 0;
        for (let i = chars.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
            sum += (chars.charCodeAt(i) - 48) * w;
        }
        const rest = sum % 11;
        return rest < 2 ? 0 : 11 - rest;
    }

    /**
     * `true` quando todos os caracteres de `value` são iguais (000..., 111... e assim por diante).
     */
    private static isRepeated(value: string): boolean {
        return new Set(value).size === 1;
    }

    /**
     * O CNPJ mantém letras, então não dá para limpar deixando só dígitos: remove os
     * separadores (espaço em branco ASCII, '.', '/' e '-') e põe as letras ASCII em
     * maiúscula. Qualquer outro caractere fica, para que a validação o aponte como
     * invalid_format.
     */
    protected sanitize(value: string): string {
        return value.replace(/[\t\n\v\f\r ./-]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        // Um CNPJ tem exatamente 14 caracteres (contados em bytes UTF-8, como no PHP).
        if (byteLength(value) !== 14) {
            return ReasonCode.WrongLength;
        }

        // As 12 primeiras posições são [0-9A-Z]; os verificadores (posições 13 e 14) são dígitos.
        const body = value.slice(0, 12);
        if (/[^0-9A-Z]/.test(body) || /\D/.test(value.slice(12))) {
            return ReasonCode.InvalidFormat;
        }

        // A Receita Federal reserva as sequências de 14 dígitos iguais (00.000.000/0000-00 etc.).
        // Os verificadores são dígitos, então só um valor todo numérico repete um caractere.
        if (Cnpj.isRepeated(value)) {
            return ReasonCode.KnownInvalid;
        }

        const dv1 = Cnpj.checkDigit(body);
        const dv2 = Cnpj.checkDigit(body + dv1);

        return value.slice(12) === `${dv1}${dv2}` ? null : ReasonCode.BadCheckDigit;
    }

    /**
     * Matriz (o número de ordem nas posições 9 a 12 é 0001) e se o número usa o formato
     * alfanumérico (há alguma letra).
     */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({
            isHeadOffice: normalized.slice(8, 12) === '0001',
            isAlphanumeric: /[A-Z]/.test(normalized),
        });
    }

    /**
     * Máscara canônica do CNPJ: XX.XXX.XXX/XXXX-00, com letras permitidas nas 12 primeiras
     * posições.
     */
    protected mask(stripped: string): string {
        return stripped.replace(
            /^([0-9A-Z]{2})([0-9A-Z]{3})([0-9A-Z]{3})([0-9A-Z]{4})(\d{2})$/,
            '$1.$2.$3/$4-$5',
        );
    }
}
