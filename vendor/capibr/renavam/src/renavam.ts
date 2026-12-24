import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Pesos dos 10 dígitos-base, da esquerda para a direita (a base lida a partir do último
 * dígito recebe 2, 3, 4, 5, 6, 7, 8, 9, 2, 3).
 */
const WEIGHTS: readonly number[] = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Valida números de RENAVAM (Registro Nacional de Veículos Automotores): 10 dígitos-base
 * e 1 dígito verificador.
 *
 * Dígito verificador: soma ponderada da base (pesos 2, 3, 4, 5, 6, 7, 8, 9, 2, 3 do
 * último dígito-base para o primeiro) e depois 11 menos a soma módulo 11; resultado 10
 * ou 11 dá 0.
 *
 * O RENAVAM não tem máscara canônica: format() devolve os dígitos.
 */
export class Renavam extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'renavam';
    }

    /**
     * Gera um RENAVAM válido (11 dígitos).
     *
     * @param _formatted O RENAVAM não tem máscara, então o número é o mesmo de qualquer
     *   jeito; o parâmetro fica pela mesma assinatura do PHP.
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(_formatted?: boolean): string {
        let base: string;
        do {
            base = randomDigits(10);
        } while (Renavam.isRepeated(base));

        return base + Renavam.checkDigit(base);
    }

    /**
     * Dígito verificador dos 10 primeiros dígitos de `digits` (a base); qualquer dígito depois é
     * ignorado.
     */
    private static checkDigit(digits: string): number {
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += (digits.charCodeAt(i) - 48) * (WEIGHTS[i] as number);
        }
        const dv = 11 - (sum % 11);
        return dv >= 10 ? 0 : dv;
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

        // O registro nacional não atribui número formado por um único dígito repetido.
        if (Renavam.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        return digits[10] === String(Renavam.checkDigit(digits)) ? null : ReasonCode.BadCheckDigit;
    }
}
