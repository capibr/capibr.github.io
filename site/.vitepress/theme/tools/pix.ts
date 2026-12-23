// Lógica da ferramenta de chave Pix de /ferramentas, rodando o @capibr/pix a partir do código
// copiado em vendor (veja tools/cpf.ts).
import { generate, validate, type PixKeyType } from '@capibr/pix';
import { explainReason } from './reasons';
import { compactMeta } from './shared';

/** Os cinco tipos de chave, na ordem em que a biblioteca os detecta, com um rótulo em português. */
export const PIX_KEY_TYPES: readonly { type: PixKeyType; label: string }[] = [
    { type: 'phone', label: 'Telefone' },
    { type: 'email', label: 'E-mail' },
    { type: 'evp', label: 'Chave aleatória (EVP)' },
    { type: 'cpf', label: 'CPF' },
    { type: 'cnpj', label: 'CNPJ' },
];

export interface PixInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    /** meta.keyType de uma chave válida, null quando inválida. */
    keyType: PixKeyType | null;
    /** O nome desse tipo em português, null quando inválida. */
    keyTypeLabel: string | null;
    meta: Record<string, unknown> | null;
}

export function inspectPix(value: string): PixInspection {
    const result = validate(value);
    const keyType = (result.meta?.keyType ?? null) as PixKeyType | null;

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason('pix', result.reason),
        normalized: result.normalized,
        keyType,
        keyTypeLabel: PIX_KEY_TYPES.find((k) => k.type === keyType)?.label ?? null,
        meta: compactMeta(result.meta),
    };
}

/** Uma chave Pix válida de `type`, para dados de teste (nenhuma está registrada no DICT). */
export function generatePixKey(type: PixKeyType): string {
    return generate(type);
}
