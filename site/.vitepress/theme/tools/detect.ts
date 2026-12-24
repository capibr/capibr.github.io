// Lógica da demonstração ao vivo da home: adivinha se a entrada é um CPF ou um CNPJ e roda a
// biblioteca certa a partir do código copiado em vendor.
import { inspectCnpj } from './cnpj';
import { inspectCpf } from './cpf';

export type DetectedKind = 'cpf' | 'cnpj';

export interface Detection {
    kind: DetectedKind;
    /** Nada digitado ainda (só espaços ou pontuação). */
    empty: boolean;
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    formatted: string;
    /** Fatos curtos para mostrar abaixo do veredito, como a região fiscal. */
    facts: { label: string; value: string }[];
}

/**
 * Um CPF tem 11 dígitos e nenhuma letra; qualquer coisa com letra ou com mais de 11 caracteres é
 * lida como CNPJ (numérico ou alfanumérico).
 */
export function detectKind(value: string): DetectedKind {
    const chars = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
    return /[A-Z]/.test(chars) || chars.length > 11 ? 'cnpj' : 'cpf';
}

export function inspectDocument(value: string): Detection {
    const kind = detectKind(value);
    const empty = value.replace(/[^0-9A-Za-z]/g, '') === '';

    if (kind === 'cpf') {
        const r = inspectCpf(value);
        return {
            kind,
            empty,
            valid: r.valid,
            reason: r.reason,
            reasonText: r.reasonText,
            formatted: r.formatted,
            facts: r.valid ? [{ label: 'Região fiscal', value: r.regionStates.join(', ') }] : [],
        };
    }

    const r = inspectCnpj(value);
    return {
        kind,
        empty,
        valid: r.valid,
        reason: r.reason,
        reasonText: r.reasonText,
        formatted: r.formatted,
        facts: r.valid
            ? [
                  { label: 'Estabelecimento', value: r.isHeadOffice ? 'Matriz' : 'Filial' },
                  { label: 'Formato', value: r.isAlphanumeric ? 'Alfanumérico' : 'Numérico' },
              ]
            : [],
    };
}
