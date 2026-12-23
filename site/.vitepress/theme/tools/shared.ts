// Small helpers shared by the tools on /ferramentas.

/** The non-null fields of a result's meta, or null when the result has no meta. */
export function compactMeta(meta: object | null): Record<string, unknown> | null {
    return meta ? Object.fromEntries(Object.entries(meta).filter(([, v]) => v !== null)) : null;
}

/** How many items a generator makes: the requested amount, clamped to 1..100. */
export function clampCount(count: number): number {
    return Math.min(100, Math.max(1, Math.trunc(Number(count) || 1)));
}

/** Calls `make` `count` times (clamped to 1..100) and returns the results. */
export function many(count: number, make: () => string): string[] {
    return Array.from({ length: clampCount(count) }, make);
}

/** A value as TypeScript source, with single quotes like the examples of the site. */
export function literal(value: unknown): string {
    return typeof value === 'string'
        ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
        : JSON.stringify(value);
}
