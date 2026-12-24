import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Cpf } from '@capibr/cpf';
import type { RgInfo, RgOptions } from './types.js';

/** As 27 unidades federativas. */
const UFS: readonly string[] = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
];

/** Põe em maiúscula só as letras ASCII, como faz o strtoupper() do PHP. */
function upperAscii(value: string): string {
    return value.replace(/[a-z]/g, (c) => c.toUpperCase());
}

/**
 * Valida o número do RG (carteira de identidade) e da Carteira de Identidade Nacional (CIN),
 * cujo número é o CPF.
 *
 * Cada estado numera os próprios RGs (a Lei 7.116/1983 deixa o número a cargo do órgão
 * emissor), e nenhum estado publica uma regra de dígito verificador que se possa confirmar
 * numa fonte oficial. Por isso o RG é conferido só pelo formato: dígitos, terminando
 * opcionalmente em `X`, de 5 a 14 caracteres depois de tirar os separadores. Com
 * `cin: true` o número é um CPF e os dígitos verificadores dele são conferidos.
 */
export class Rg extends AbstractValidatableDocument {
    private readonly uf: string | null;
    private readonly ufUnknown: boolean;
    private readonly cin: boolean;

    constructor(value: string, options: RgOptions = {}) {
        super(value);
        const uf =
            typeof options.uf === 'string'
                ? upperAscii(options.uf.replace(/[\t\n\v\f\r ]/g, ''))
                : null;
        this.ufUnknown = uf !== null && !UFS.includes(uf);
        this.uf = this.ufUnknown ? null : uf;
        this.cin = options.cin === true;
    }

    protected documentName(): string {
        return 'rg';
    }

    /**
     * Gera um número para dados de teste: um CPF quando `cin` é `true`; senão, 9 dígitos
     * aleatórios (o formato de um RG; nenhum dígito verificador estadual é calculado, já que
     * nenhum pôde ser confirmado).
     *
     * @param options.cin Gera uma CIN (um CPF válido).
     * @param options.formatted Quando `true`, a CIN vem com a máscara do CPF (000.000.000-00).
     */
    static generate(
        options: { readonly cin?: boolean; readonly formatted?: boolean } = {},
    ): string {
        return options.cin === true ? Cpf.generate(options.formatted === true) : randomDigits(9);
    }

    /**
     * A CIN fica só com os dígitos do CPF. O RG perde espaços em branco ASCII, pontos, hífens e
     * barras e tem as letras ASCII postas em maiúscula; qualquer outro caractere fica, para que
     * a validação o aponte como invalid_format.
     */
    protected sanitize(value: string): string {
        return this.cin
            ? value.replace(/\D/g, '')
            : upperAscii(value.replace(/[\t\n\v\f\r ./-]/g, ''));
    }

    protected doValidate(): ReasonCode | null {
        const reason = this.cin ? new Cpf(this._raw).validate().reason : this.shapeReason();
        if (reason !== null) {
            return reason;
        }
        return this.ufUnknown ? ReasonCode.UnknownUf : null;
    }

    /** Dígitos, terminando opcionalmente em X, de 5 a 14 caracteres. */
    private shapeReason(): ReasonCode | null {
        const value = this.sanitize(this._raw);
        if (!/^\d*X?$/.test(value)) {
            return ReasonCode.InvalidFormat;
        }
        return value.length < 5 || value.length > 14 ? ReasonCode.WrongLength : null;
    }

    /** O estado informado e o tipo de número (`'rg'` ou `'cin'`). */
    protected extractMeta(): DocumentMeta {
        return documentMeta({ uf: this.uf, type: this.cin ? 'cin' : 'rg' });
    }

    /** A CIN usa a máscara do CPF (000.000.000-00); o RG não tem máscara nacional. */
    protected mask(stripped: string): string {
        return this.cin ? new Cpf(stripped).format() : stripped;
    }

    /**
     * Tipo, estado e se os dígitos verificadores foram conferidos, para um número válido; `null`
     * quando ele não é válido ou foi aceito só pela lista de permissão.
     */
    info(): RgInfo | null {
        const { meta } = this.validate();
        return meta === null
            ? null
            : { type: this.cin ? 'cin' : 'rg', uf: meta.uf, checked: this.cin };
    }
}
