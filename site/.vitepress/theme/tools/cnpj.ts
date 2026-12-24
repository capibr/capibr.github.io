// Lógica das ferramentas de CNPJ de /ferramentas, rodando o @capibr/cnpj a partir do código copiado
// em vendor (veja tools/cpf.ts).
import { format, generate, strip, validate } from '@capibr/cnpj';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';

export interface CnpjInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    stripped: string;
    /** meta.isHeadOffice: true para a matriz (ordem 0001), null quando inválido. */
    isHeadOffice: boolean | null;
    /** meta.isAlphanumeric: true quando o CNPJ tem letra, null quando inválido. */
    isAlphanumeric: boolean | null;
    meta: Record<string, unknown> | null;
}

export function inspectCnpj(value: string): CnpjInspection {
    const result = validate(value);

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason('cnpj', result.reason),
        normalized: result.normalized,
        formatted: format(value),
        stripped: strip(value),
        isHeadOffice: result.meta?.isHeadOffice ?? null,
        isAlphanumeric: result.meta?.isAlphanumeric ?? null,
        meta: compactMeta(result.meta),
    };
}

/**
 * Gera `count` CNPJs válidos (entre 1 e 100), com máscara quando `formatted` é true e com letras
 * nas 12 primeiras posições quando `alphanumeric` é true.
 */
export function generateCnpjs(count: number, formatted: boolean, alphanumeric: boolean): string[] {
    return many(count, () => generate(formatted, alphanumeric));
}
