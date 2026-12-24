import { ValidationException } from '../exceptions/validation-exception.js';
import type { ReasonCode } from './reason-code.js';
import { ReasonCode as Reason } from './reason-code.js';
import type { DocumentMeta, ValidationResult } from './validation-result.js';

/**
 * Contrato dos validadores de documento.
 *
 * Define a API pública que todo validador implementa: validação com resultado
 * detalhado, atalho booleano, validação que lança exceção, listas de permissão e
 * de bloqueio indiferentes à máscara e acesso ao valor original.
 *
 * @see {@link AbstractValidatableDocument} Implementação base padrão.
 */
export interface ValidatableDocument {
    /** Valida o valor atual e devolve o resultado detalhado. */
    validate(): ValidationResult;
    /** Atalho booleano de {@link validate}: `true` quando o valor é válido. */
    isValid(): boolean;
    /**
     * Valida ou lança uma {@link ValidationException} com o motivo da falha.
     *
     * @throws {@link ValidationException} Se a validação falhar.
     */
    validateOrFail(): void;
    /** Rejeita os valores dados, seja qual for o dígito verificador (indiferente à máscara). */
    denyList(values: string[]): this;
    /** Aceita os valores dados, seja qual for o dígito verificador (indiferente à máscara). */
    allowList(values: string[]): this;
    /** Devolve o valor original, como foi informado. */
    raw(): string;
    /** Devolve o valor canônico, sem nenhum caractere de máscara. */
    strip(): string;
    /**
     * Devolve o valor com a máscara canônica aplicada, quando possível.
     *
     * Só apresenta, não valida. Se o valor limpo não couber na máscara do
     * documento, ele volta sem alteração.
     */
    format(): string;
}

/**
 * Implementação base dos validadores de documento.
 *
 * As subclasses implementam {@link doValidate} com a regra do documento,
 * devolvendo `null` quando o valor é válido ou o {@link ReasonCode} que se aplica.
 * Esta classe cuida das listas de permissão e de bloqueio, da montagem dos
 * metadados e do ciclo validate / isValid / validateOrFail.
 *
 * Todo pacote de documento da Capibr estende esta classe.
 *
 * @see {@link ValidatableDocument} Contrato que esta classe implementa.
 */
export abstract class AbstractValidatableDocument implements ValidatableDocument {
    protected readonly _raw: string;
    protected _denyList: string[] = [];
    protected _allowList: string[] = [];
    private readonly _isString: boolean;

    /**
     * @param value O documento como foi digitado. Quem chama em JavaScript puro
     *   pode passar algo que não é string (`null`, `undefined`, um número, um
     *   objeto): o valor original fica vazio e a validação sempre responde
     *   `invalid_format`, em vez de lançar um TypeError.
     */
    constructor(value: string) {
        this._isString = typeof value === 'string';
        this._raw = this._isString ? value : '';
    }

    raw(): string {
        return this._raw;
    }

    /** Devolve o valor canônico, sem nenhum caractere de máscara. */
    strip(): string {
        return this.sanitize(this._raw);
    }

    /**
     * Devolve o valor com a máscara canônica aplicada, quando possível.
     *
     * Só apresenta, não valida. Delega a {@link mask}, que devolve o valor limpo
     * sem alteração quando ele não cabe na máscara.
     */
    format(): string {
        return this.mask(this.sanitize(this._raw));
    }

    denyList(values: string[]): this {
        this._denyList = values;
        return this;
    }

    allowList(values: string[]): this {
        this._allowList = values;
        return this;
    }

    validate(): ValidationResult {
        const normalized = this.sanitize(this._raw);

        // Uma entrada que não é string nunca é documento, digam o que disserem as listas.
        if (!this._isString) {
            return { valid: false, reason: Reason.InvalidFormat, normalized, meta: null };
        }

        // A lista de permissão vence tudo, inclusive o dígito verificador. Quem chama
        // aceitou o valor à força, sem provar que é um documento bem formado, então
        // nenhum metadado é extraído (extractMeta() supõe um formato já validado).
        if (this.isAllowed(this._raw)) {
            return { valid: true, reason: null, normalized, meta: null };
        }

        if (this.isDenied(this._raw)) {
            return { valid: false, reason: Reason.Denied, normalized, meta: null };
        }

        const reason = this.doValidate();

        if (reason !== null) {
            return { valid: false, reason, normalized, meta: null };
        }

        return { valid: true, reason: null, normalized, meta: this.extractMeta(normalized) };
    }

    isValid(): boolean {
        return this.validate().valid;
    }

    validateOrFail(): void {
        const result = this.validate();

        if (!result.valid) {
            throw new ValidationException(
                this.documentName(),
                result.reason as ReasonCode,
                result.normalized,
            );
        }
    }

    /**
     * Regra de validação do documento. Devolve `null` quando o valor é válido ou,
     * senão, o motivo que se aplica (na ordem de precedência de {@link ReasonCode}).
     */
    protected abstract doValidate(): ReasonCode | null;

    /**
     * Identificador curto do tipo de documento, usado nas exceções (por exemplo
     * "cpf", "cnpj"). Deve ser igual ao das outras linguagens.
     */
    protected abstract documentName(): string;

    /**
     * Extrai metadados de um valor válido e normalizado. Padrão: nenhum metadado.
     * Os validadores que tiram alguma informação do número sobrescrevem este método.
     */
    protected extractMeta(_normalized: string): DocumentMeta | null {
        return null;
    }

    /**
     * Normaliza um valor para comparar e validar.
     *
     * Padrão: remove todo caractere que não é dígito. Os validadores cujo formato
     * mantém letras (como o CNPJ alfanumérico e a placa Mercosul) sobrescrevem este método.
     */
    protected sanitize(value: string): string {
        return value.replace(/\D/g, '');
    }

    /**
     * Aplica a máscara canônica do documento a um valor já limpo.
     *
     * Padrão: sem máscara (documentos sem formato canônico de exibição). Os
     * validadores com máscara (CPF, CNPJ, CEP e outros) sobrescrevem este método e
     * devolvem a entrada sem alteração quando ela não cabe na máscara.
     */
    protected mask(stripped: string): string {
        return stripped;
    }

    /**
     * A comparação com a lista de bloqueio ignora a máscara: os dois lados são normalizados antes.
     */
    protected isDenied(value: string): boolean {
        const target = this.sanitize(value);
        return this._denyList.some(
            (entry) => typeof entry === 'string' && this.sanitize(entry) === target,
        );
    }

    /**
     * A comparação com a lista de permissão ignora a máscara: os dois lados são normalizados antes.
     */
    protected isAllowed(value: string): boolean {
        const target = this.sanitize(value);
        return this._allowList.some(
            (entry) => typeof entry === 'string' && this.sanitize(entry) === target,
        );
    }
}
