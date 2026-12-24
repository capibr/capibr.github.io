import {
    AbstractValidatableDocument,
    documentMeta,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Letras que a placa sorteia, na ordem em que o gerador as sorteia. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Layouts de uma placa de 7 caracteres. A validação e os metadados só testam um valor que
 * já tem 7 caracteres, então um padrão de 7 caracteres casa com ele inteiro, sem âncoras.
 */
const MERCOSUL = /[A-Z]{3}\d[A-Z]\d{2}/;
const OLD = /[A-Z]{3}\d{4}/;

/**
 * Valida placas de veículo brasileiras nos dois layouts em uso:
 *
 * - Mercosul: três letras, um dígito, uma letra e dois dígitos (LLLNLNN, como BRA1A23),
 *   escrita sem separador.
 * - Antiga (a placa cinza, válida até o veículo trocar de placa): três letras e quatro
 *   dígitos (LLLNNNN), escrita com hífen (ABC-1234).
 *
 * meta.pattern diz qual delas uma placa válida usa: 'mercosul' ou 'old'.
 */
export class LicensePlate extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'license-plate';
    }

    /**
     * Gera uma placa válida.
     *
     * @param formatted Quando `true`, a placa antiga vem com o hífen (ABC-1234); a placa
     *   Mercosul não tem separador, então sai igual de qualquer jeito.
     * @param old Quando `true`, a placa usa o layout antigo (LLLNNNN); senão, o layout
     *   Mercosul (LLLNLNN).
     * @returns Uma placa que sempre passa em {@link validate}.
     */
    static generate(formatted = false, old = false): string {
        const plate =
            LicensePlate.letter() +
            LicensePlate.letter() +
            LicensePlate.letter() +
            LicensePlate.digit() +
            (old ? LicensePlate.digit() : LicensePlate.letter()) +
            LicensePlate.digit() +
            LicensePlate.digit();

        return formatted ? new LicensePlate(plate).format() : plate;
    }

    /** Uma letra de A a Z. */
    private static letter(): string {
        return LETTERS[randomInt(0, 25)] as string;
    }

    /** Um dígito de 0 a 9. */
    private static digit(): string {
        return String(randomInt(0, 9));
    }

    /**
     * A placa mantém as letras, então não dá para limpar deixando só dígitos: põe as letras
     * ASCII em maiúscula e remove todo caractere que não é A-Z nem 0-9 (separadores, espaços
     * e qualquer caractere fora do ASCII).
     */
    protected sanitize(value: string): string {
        return value.replace(/[a-z]/g, (c) => c.toUpperCase()).replace(/[^A-Z0-9]/g, '');
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        if (value.length !== 7) {
            return ReasonCode.WrongLength;
        }

        // Layout Mercosul (LLLNLNN) ou antigo (LLLNNNN).
        if (!MERCOSUL.test(value) && !OLD.test(value)) {
            return ReasonCode.InvalidFormat;
        }

        return null;
    }

    /** Layout de uma placa válida em meta.pattern: 'old' ou 'mercosul'. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ pattern: OLD.test(normalized) ? 'old' : 'mercosul' });
    }

    /** A placa antiga é escrita com hífen (ABC-1234); a Mercosul não tem separador. */
    protected mask(stripped: string): string {
        return stripped.replace(/^([A-Z]{3})(\d{4})$/, '$1-$2');
    }
}
