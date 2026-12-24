import type { ReasonCode } from './reason-code.js';

/**
 * Metadados extraídos de um documento válido, offline, a partir do próprio número.
 *
 * Formato fixo: todo campo está sempre presente e vale `null` por padrão, igual ao
 * `DocumentMeta` das outras linguagens, para que `meta` seja serializado da mesma
 * forma em todas. Só os campos que fazem sentido para o documento têm valor (por
 * exemplo `uf` no CPF e na IE, `type` no CNS); os demais ficam `null`. Monte as
 * instâncias com {@link documentMeta}.
 */
export interface DocumentMeta {
    /** Unidade federativa (estado), como 'SP' (região fiscal do CPF, IE). */
    readonly uf: string | null;
    /** Subtipo do documento, como 'definitive' ou 'provisional' no CNS. */
    readonly type: string | null;
    /** Bandeira do cartão deduzida do BIN (melhor esforço). */
    readonly brand: string | null;
    /** Tipo da chave PIX, como 'cpf', 'email', 'phone' ou 'evp'. */
    readonly keyType: string | null;
    /** CNPJ: se é a matriz, e não uma filial. */
    readonly isHeadOffice: boolean | null;
    /** CNPJ: se o número usa o formato alfanumérico. */
    readonly isAlphanumeric: boolean | null;
    /** Layout da placa, como 'mercosul' ou 'old'. */
    readonly pattern: string | null;
}

/**
 * Monta um {@link DocumentMeta}, preenchendo com `null` todo campo não informado.
 * Segue os valores padrão do `DocumentMeta` das outras linguagens, para que o objeto
 * tenha o mesmo formato em todas.
 */
export function documentMeta(fields: Partial<DocumentMeta>): DocumentMeta {
    return {
        uf: fields.uf ?? null,
        type: fields.type ?? null,
        brand: fields.brand ?? null,
        keyType: fields.keyType ?? null,
        isHeadOffice: fields.isHeadOffice ?? null,
        isAlphanumeric: fields.isAlphanumeric ?? null,
        pattern: fields.pattern ?? null,
    };
}

/**
 * Resultado detalhado de uma validação.
 *
 * Devolvido por `ValidatableDocument.validate()`. No sucesso, `valid` é `true`,
 * `reason` é `null` e `meta` pode trazer metadados extraídos. Na falha, `valid` é
 * `false` e `reason` traz a causa legível por máquina. `normalized` sempre traz a
 * forma canônica normalizada da entrada, válida ou não.
 *
 * Igual ao `ValidationResult` das outras linguagens, para manter a paridade.
 */
export interface ValidationResult {
    readonly valid: boolean;
    readonly reason: ReasonCode | null;
    readonly normalized: string;
    readonly meta: DocumentMeta | null;
}
