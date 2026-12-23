// Lógica das ferramentas de CPF de /ferramentas. Roda a biblioteca a partir do código copiado em
// vendor (vendor/capibr, com o alias @capibr/cpf na configuração do VitePress), para a página
// mostrar exatamente o que o pacote devolve.
import { format, generate, strip, validate } from '@capibr/cpf';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';

export interface CpfInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    stripped: string;
    /** Código da região fiscal como vem em meta.uf, por exemplo 'ES-RJ'. */
    region: string | null;
    /** Os estados dessa região, por exemplo ['ES', 'RJ']. */
    regionStates: string[];
    meta: Record<string, unknown> | null;
}

export function inspectCpf(value: string): CpfInspection {
    const result = validate(value);
    const region = result.meta?.uf ?? null;

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason('cpf', result.reason),
        normalized: result.normalized,
        formatted: format(value),
        stripped: strip(value),
        region,
        regionStates: region ? region.split('-') : [],
        meta: compactMeta(result.meta),
    };
}

/** Gera `count` CPFs válidos (entre 1 e 100), com máscara quando `formatted` é true. */
export function generateCpfs(count: number, formatted: boolean): string[] {
    return many(count, () => generate(formatted));
}
