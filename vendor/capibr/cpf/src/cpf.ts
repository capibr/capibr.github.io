import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/**
 * Região fiscal pelo 9º dígito (índice 8). Cada dígito corresponde a um grupo de
 * estados, não a uma única UF, por isso o valor é a lista de estados da região.
 */
const FISCAL_REGIONS: readonly string[] = [
    'RS',
    'DF-GO-MS-MT-TO',
    'AC-AM-AP-PA-RO-RR',
    'CE-MA-PI',
    'AL-PB-PE-RN',
    'BA-SE',
    'MG',
    'ES-RJ',
    'SP',
    'PR-SC',
];

/**
 * Valida números de CPF (Cadastro de Pessoas Físicas).
 *
 * Aplica o algoritmo de módulo 11 com dois dígitos verificadores.
 */
export class Cpf extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cpf';
    }

    /**
     * Gera um CPF válido.
     *
     * @param formatted Quando `true`, devolve a forma com máscara (000.000.000-00).
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(formatted = false): string {
        // 9 dígitos-base aleatórios, sem a sequência de dígitos repetidos (reservada, inválida).
        let base: string;
        do {
            base = randomDigits(9);
        } while (Cpf.isRepeated(base));

        const dv1 = Cpf.checkDigit(base, 10);
        const dv2 = Cpf.checkDigit(base + dv1, 11);
        const value = base + dv1 + dv2;

        return formatted ? new Cpf(value).format() : value;
    }

    /**
     * Dígito verificador de módulo 11 sobre `digits`, com pesos decrescentes a partir de
     * `startWeight`. Resto menor que 2 dá 0 (a convenção do CPF).
     */
    private static checkDigit(digits: string, startWeight: number): number {
        let sum = 0;
        for (let i = 0, w = startWeight; i < digits.length; i++, w--) {
            sum += Number(digits[i]) * w;
        }
        const rest = sum % 11;
        return rest < 2 ? 0 : 11 - rest;
    }

    /**
     * `true` quando todos os caracteres de `digits` são iguais (000..., 111... e assim por diante).
     */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        if (digits.length !== 11) {
            return ReasonCode.WrongLength;
        }

        // A Receita Federal reserva toda sequência de 11 dígitos iguais (000...000, 111...111)
        // como inválida: nenhum CPF válido tem todos os dígitos iguais.
        if (Cpf.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        // DV1: soma ponderada dos 9 primeiros dígitos (pesos de 10 a 2), módulo 11.
        // DV2: soma ponderada dos 10 primeiros dígitos, DV1 incluído (pesos de 11 a 2), módulo 11.
        // Nos dois, resto menor que 2 dá 0; senão, 11 menos o resto.
        const dv1 = Cpf.checkDigit(digits.slice(0, 9), 10);
        const dv2 = Cpf.checkDigit(digits.slice(0, 10), 11);

        if (digits[9] !== String(dv1) || digits[10] !== String(dv2)) {
            return ReasonCode.BadCheckDigit;
        }

        return null;
    }

    /** Região fiscal (grupo de estados) deduzida do 9º dígito. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ uf: FISCAL_REGIONS[Number(normalized[8])] });
    }

    /** Máscara canônica do CPF: 000.000.000-00. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    }
}
