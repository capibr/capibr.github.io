import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/**
 * Valida números de CNS (Cartão Nacional de Saúde).
 *
 * Segue a rotina do Ministério da Saúde: um cartão que começa com 1 ou 2 é definitivo e
 * derivado de um número de PIS; um cartão que começa com 7, 8 ou 9 é provisório e só
 * precisa que a soma ponderada seja divisível por 11.
 */
export class Cns extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cns';
    }

    /**
     * Gera um CNS válido (tipo provisório, começando com 7, 8 ou 9).
     *
     * O cartão provisório só exige que a soma ponderada (pesos de 15 a 1) seja divisível por
     * 11, então os 14 primeiros dígitos são sorteados e o último é calculado; quando nenhum
     * dígito único fecha a soma, sorteia de novo. Assim não é preciso reproduzir as regras
     * de sufixo do cartão definitivo (tipos 1 e 2).
     *
     * @param formatted Quando `true`, devolve a forma com máscara (000 0000 0000 0000).
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(formatted = false): string {
        for (;;) {
            const head = randomDigits(14, String(randomInt(7, 9)));

            // Soma ponderada (pesos de 15 a 2) dos 14 primeiros dígitos; o 15º peso é 1, então o
            // último dígito precisa deixar o total divisível por 11.
            const last = (11 - (Cns.weightedSum(head) % 11)) % 11;

            if (last < 10) {
                const value = head + last;
                return formatted ? new Cns(value).format() : value;
            }
            // Não existe último dígito 10: sorteia de novo.
        }
    }

    /** Soma de cada dígito de `digits` vezes o seu peso, a partir de 15, decrescendo. */
    private static weightedSum(digits: string): number {
        let sum = 0;
        for (let i = 0; i < digits.length; i++) {
            sum += Number(digits[i]) * (15 - i);
        }
        return sum;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        if (digits.length !== 15) {
            return ReasonCode.WrongLength;
        }

        const first = digits[0];

        // Definitivo (1 ou 2): montado a partir do PIS nos 11 primeiros dígitos (pesos de 15 a 5).
        // DV = 11 menos o resto, com as regras do Ministério da Saúde:
        //   - DV 11 vira 0, sufixo '000';
        //   - DV 10: soma 2 à soma, DV = 11 menos o novo resto, sufixo '001';
        //   - nos demais casos, sufixo '000'.
        if (first === '1' || first === '2') {
            const pis = digits.slice(0, 11);
            let sum = Cns.weightedSum(pis);
            let dv = 11 - (sum % 11);
            let expected: string;

            if (dv === 11) {
                expected = pis + '0000';
            } else if (dv === 10) {
                sum += 2;
                dv = 11 - (sum % 11);
                expected = pis + '001' + String(dv);
            } else {
                expected = pis + '000' + String(dv);
            }

            return digits === expected ? null : ReasonCode.BadCheckDigit;
        }

        // Provisório (7, 8 ou 9): a soma ponderada (pesos de 15 a 1) precisa ser divisível por 11.
        if (first === '7' || first === '8' || first === '9') {
            return Cns.weightedSum(digits) % 11 === 0 ? null : ReasonCode.BadCheckDigit;
        }

        // Qualquer outro primeiro dígito não é faixa de CNS.
        return ReasonCode.InvalidFormat;
    }

    /** Tipo do CNS pelo primeiro dígito: 1 e 2 definitivo, 7, 8 e 9 provisório. */
    protected extractMeta(normalized: string): DocumentMeta {
        const first = normalized[0];
        return documentMeta({
            type: first === '1' || first === '2' ? 'definitive' : 'provisional',
        });
    }

    /** Máscara canônica do CNS: 000 0000 0000 0000. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{4})(\d{4})(\d{4})$/, '$1 $2 $3 $4');
    }
}
