import { AbstractValidatableDocument, randomDigits, ReasonCode } from '@capibr/core';

/**
 * Valida números de CEP (Código de Endereçamento Postal).
 *
 * Só formato: um CEP é válido quando restam exatamente 8 dígitos depois de remover todo
 * outro caractere. Não há dígito verificador.
 */
export class Cep extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cep';
    }

    /**
     * Gera um CEP válido (8 dígitos aleatórios; só formato, sem dígito verificador).
     *
     * @param formatted Quando `true`, devolve a forma com máscara (00000-000).
     * @returns Um número que sempre passa em {@link validate}.
     */
    static generate(formatted = false): string {
        const value = randomDigits(8);
        return formatted ? new Cep(value).format() : value;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // Só o formato é conferido: as regras de faixa e de localidade ficam com a aplicação,
        // porque os Correios (ECT) podem atribuir faixas novas depois desta versão.
        return digits.length === 8 ? null : ReasonCode.WrongLength;
    }

    /** Máscara canônica do CEP: 00000-000. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{5})(\d{3})$/, '$1-$2');
    }
}
