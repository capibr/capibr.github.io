// Pequenas funções compartilhadas pelas ferramentas de /ferramentas.

/** Os campos não nulos do meta de um resultado, ou null quando o resultado não tem meta. */
export function compactMeta(meta: object | null): Record<string, unknown> | null {
    return meta ? Object.fromEntries(Object.entries(meta).filter(([, v]) => v !== null)) : null;
}

/** Quantos itens um gerador faz: a quantidade pedida, entre 1 e 100. */
export function clampCount(count: number): number {
    return Math.min(100, Math.max(1, Math.trunc(Number(count) || 1)));
}

/** Chama `make` `count` vezes (entre 1 e 100) e devolve os resultados. */
export function many(count: number, make: () => string): string[] {
    return Array.from({ length: clampCount(count) }, make);
}

/** Um valor como código TypeScript, com aspas simples como nos exemplos do site. */
export function literal(value: unknown): string {
    return typeof value === 'string'
        ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
        : JSON.stringify(value);
}
