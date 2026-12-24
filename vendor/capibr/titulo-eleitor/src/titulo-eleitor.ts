import { AbstractValidatableDocument, randomInt, ReasonCode } from '@capibr/core';

/**
 * Valida números de título de eleitor (número de inscrição eleitoral).
 *
 * Os 12 dígitos são um sequencial de 8 dígitos, o código de 2 dígitos da UF onde a
 * inscrição foi feita (01 a 28) e dois dígitos verificadores de módulo 11: o primeiro
 * sobre o sequencial e o segundo sobre o código da UF seguido do primeiro verificador
 * (Resolução TSE nº 23.659/2021, art. 36).
 */
export class TituloEleitor extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'titulo-eleitor';
    }

    /**
     * Gera um número de título de eleitor válido.
     *
     * @param _formatted Ignorado: o título de eleitor não tem máscara canônica, então o valor
     *   é o mesmo de qualquer jeito. O parâmetro fica pela mesma assinatura do PHP.
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(_formatted?: boolean): string {
        // Sequencial de 8 dígitos e um código de UF de 01 a 28.
        const serial = String(randomInt(1, 99999999)).padStart(8, '0');
        const uf = String(randomInt(1, 28)).padStart(2, '0');

        const dv1 = TituloEleitor.firstCheckDigit(serial);
        const dv2 = TituloEleitor.secondCheckDigit(uf, dv1);
        return serial + uf + dv1 + dv2;
    }

    /** Soma ponderada do sequencial (pesos de 2 a 9), módulo 11; 10 dá 0. */
    private static firstCheckDigit(serial: string): number {
        let sum = 0;
        for (let i = 0; i < serial.length; i++) {
            sum += Number(serial[i]) * (i + 2);
        }
        const dv = sum % 11;
        return dv === 10 ? 0 : dv;
    }

    /** Dígitos do código da UF e o primeiro verificador (pesos 7, 8, 9), módulo 11; 10 dá 0. */
    private static secondCheckDigit(uf: string, dv1: number): number {
        let sum = dv1 * 9;
        for (let i = 0; i < uf.length; i++) {
            sum += Number(uf[i]) * (i + 7);
        }
        const dv = sum % 11;
        return dv === 10 ? 0 : dv;
    }

    /**
     * `true` quando todos os caracteres de `digits` são iguais (000..., 111... e assim por diante).
     */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        if (digits.length !== 12) {
            return ReasonCode.WrongLength;
        }

        // A Justiça Eleitoral não emite sequências de dígitos todos iguais.
        if (TituloEleitor.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        const uf = digits.slice(8, 10);
        const dv1 = TituloEleitor.firstCheckDigit(digits.slice(0, 8));
        const dv2 = TituloEleitor.secondCheckDigit(uf, dv1);

        if (digits[10] !== String(dv1) || digits[11] !== String(dv2)) {
            return ReasonCode.BadCheckDigit;
        }

        // O código da UF vai de 01 (SP) a 28 (Exterior, ZZ): Resolução TSE nº 23.659/2021,
        // art. 36, parágrafo único, alínea b.
        const code = Number(uf);
        if (code < 1 || code > 28) {
            return ReasonCode.UnknownUf;
        }

        return null;
    }
}
