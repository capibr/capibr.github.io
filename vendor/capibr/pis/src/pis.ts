import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/** Pesos dos 10 dígitos-base, da esquerda para a direita. */
const WEIGHTS: readonly number[] = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Valida números de PIS/PASEP/NIT (Programa de Integração Social).
 *
 * PIS, PASEP, NIT e NIS compartilham o mesmo número de 11 dígitos e o mesmo dígito
 * verificador de módulo 11, então esta classe valida todos eles.
 */
export class Pis extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pis';
    }

    /**
     * Gera um PIS/PASEP válido.
     *
     * @param formatted Quando `true`, devolve a forma com máscara (000.00000.00-0).
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(formatted = false): string {
        // 10 dígitos-base aleatórios, sem a sequência de dígitos repetidos (reservada, inválida).
        let base: string;
        do {
            base = randomDigits(10);
        } while (Pis.isRepeated(base));

        const value = base + Pis.checkDigit(base);

        return formatted ? new Pis(value).format() : value;
    }

    /**
     * Dígito verificador de módulo 11 sobre os 10 dígitos-base (pesos 3, 2, 9, 8, 7, 6, 5,
     * 4, 3, 2): 11 menos o resto, exceto que 10 e 11 (resto 1 ou 0) dão 0.
     */
    private static checkDigit(base: string): number {
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += Number(base[i]) * WEIGHTS[i];
        }
        const dv = 11 - (sum % 11);
        return dv === 10 || dv === 11 ? 0 : dv;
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

        // A Caixa Econômica Federal nunca emite 11 dígitos iguais (000...000, 111...111).
        if (Pis.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        // O 11º dígito é o verificador dos 10 primeiros.
        return digits[10] === String(Pis.checkDigit(digits)) ? null : ReasonCode.BadCheckDigit;
    }

    /** Máscara canônica do PIS: 000.00000.00-0. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{5})(\d{2})(\d)$/, '$1.$2.$3-$4');
    }
}
