import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Dígito do tipo de livro (posição 15) para o tipo de certidão. */
const BOOK_TYPES: Readonly<Record<string, string>> = {
    '1': 'birth', // Livro A
    '2': 'marriage', // Livro B
    '3': 'marriage', // Livro B-Auxiliar
    '4': 'death', // Livro C
    '5': 'stillbirth', // Livro C-Auxiliar (natimorto)
    '7': 'other', // Livro E
};

/**
 * Valida a matrícula das certidões do registro civil (nascimento, casamento e óbito), o
 * número nacional de 32 dígitos do Provimento CNJ 63/2017, consolidado pelo Provimento
 * 149/2023.
 *
 * Layout (32 dígitos): CNS da serventia (6), acervo (2), RCPN (2), ano (4), tipo de
 * livro (1), livro (5), folha (3), termo (7), D1 (1), D2 (1).
 *
 * Os dígitos verificadores usam módulo 11 com um passo x10: cada dígito é
 * (soma ponderada x 10) % 11, e resto 10 dá 1. Não confundir com o número de processo
 * judicial de 20 dígitos nem com o CNM dos imóveis, que usam módulo 97.
 */
export class Certidao extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'certidao';
    }

    /**
     * Gera uma matrícula válida de 32 dígitos: um código de serventia aleatório, acervo 01,
     * RCPN 55, um ano de 1976 até o ano corrente (pelo relógio, em UTC), um dos tipos de livro
     * conhecidos, livro, folha e termo aleatórios e os dois dígitos verificadores. Só para dados
     * de teste: não aponta para um registro real.
     *
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(): string {
        const bookTypes = Object.keys(BOOK_TYPES);
        const base =
            randomDigits(6) +
            '01' +
            '55' +
            String(randomInt(1976, new Date().getUTCFullYear())) +
            bookTypes[randomInt(0, bookTypes.length - 1)] +
            randomDigits(5) +
            randomDigits(3) +
            randomDigits(7);
        const d1 = Certidao.checkDigit(base, 31);
        const d2 = Certidao.checkDigit(base + d1, 32);

        return `${base}${d1}${d2}`;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        if (digits.length !== 32) {
            return ReasonCode.WrongLength;
        }

        const d1 = Certidao.checkDigit(digits.slice(0, 30), 31);
        const d2 = Certidao.checkDigit(digits.slice(0, 31), 32);

        if (digits[30] !== String(d1) || digits[31] !== String(d2)) {
            return ReasonCode.BadCheckDigit;
        }

        return null;
    }

    /**
     * Dígito verificador de módulo 11 x10: soma ponderada de `digits` com pesos decrescentes
     * de `startWeight` até 2, depois (soma x 10) % 11; resto 10 dá 1.
     */
    private static checkDigit(digits: string, startWeight: number): number {
        let sum = 0;
        for (let i = 0, w = startWeight; i < digits.length; i++, w--) {
            sum += Number(digits[i]) * w;
        }
        const dv = (sum * 10) % 11;
        return dv === 10 ? 1 : dv;
    }

    /**
     * Tipo de certidão pelo dígito do tipo de livro (posição 15); `null` para um dígito sem
     * correspondência.
     */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ type: BOOK_TYPES[normalized.charAt(14)] });
    }
}
