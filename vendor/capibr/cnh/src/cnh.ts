import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Valida o número de registro da CNH (Carteira Nacional de Habilitação): 9 dígitos-base
 * e 2 dígitos verificadores.
 *
 * Dígitos verificadores, sobre os 9 dígitos-base:
 *  1. DV1: soma ponderada com pesos de 9 a 1, módulo 11. Resto 10 dá 0 e marca o DV1
 *     como estourado.
 *  2. DV2: soma ponderada com pesos de 1 a 9, módulo 11. Se o DV1 estourou, subtrai 2,
 *     somando 11 a um resultado negativo (então 0 vira 9 e 1 vira 10). Resultado 10 dá 0.
 *
 * A CNH não tem máscara canônica: format() devolve os dígitos.
 */
export class Cnh extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cnh';
    }

    /**
     * Gera um número de registro de CNH válido (11 dígitos, sem máscara).
     *
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(): string {
        // Uma base de um dígito repetido nove vezes dá esse dígito onze vezes, que a
        // validação rejeita como known_invalid, então ela é sorteada de novo.
        let base: string;
        do {
            base = randomDigits(9);
        } while (Cnh.isRepeated(base));

        return base + Cnh.checkDigits(base);
    }

    /**
     * Os dois dígitos verificadores dos 9 primeiros dígitos de `digits` (a base), como uma
     * string de 2 caracteres. Qualquer dígito depois do nono é ignorado.
     */
    private static checkDigits(digits: string): string {
        let sum1 = 0;
        let sum2 = 0;
        for (let i = 0; i < 9; i++) {
            const digit = digits.charCodeAt(i) - 48;
            sum1 += digit * (9 - i);
            sum2 += digit * (i + 1);
        }

        let dv1 = sum1 % 11;
        let dv2 = sum2 % 11;
        if (dv1 === 10) {
            dv1 = 0;
            // Subtrai 2, somando 11 quando o resultado é negativo: o mesmo que (dv2 + 9) % 11
            // para um resto de 0 a 10.
            dv2 = (dv2 + 9) % 11;
        }
        if (dv2 === 10) {
            dv2 = 0;
        }

        return `${dv1}${dv2}`;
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

        // O órgão emissor não usa número formado por um único dígito repetido.
        if (Cnh.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        return digits.slice(9) === Cnh.checkDigits(digits) ? null : ReasonCode.BadCheckDigit;
    }
}
