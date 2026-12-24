/**
 * Datas de calendário como dias inteiros desde 1970-01-01 (UTC), a forma em que os geradores
 * sorteiam.
 */

const DAY_MS = 86_400_000;

/** Hoje, em UTC. */
export function today(): number {
    return Math.floor(Date.now() / DAY_MS);
}

/**
 * Lê uma data ISO (`YYYY-MM-DD`) de um dia real do calendário, do ano 1900 em diante.
 *
 * @throws {RangeError} Quando `value` não é uma data assim.
 */
export function parseDate(value: unknown): number {
    const [year, month, day] = String(value).split('-').map(Number) as [number, number, number];
    const days = Date.UTC(year, month - 1, day) / DAY_MS;
    // A forma ISO do dia lido tem de devolver a entrada: isso rejeita outros formatos
    // ('2026-1-01', '2026-01-01-01') e dias que não existem ('2026-02-30').
    if (year >= 1900 && Number.isInteger(days) && toIso(days) === value) {
        return days;
    }
    throw new RangeError(
        `fake-data: the reference date must be a YYYY-MM-DD date from 1900 on, got ${JSON.stringify(value)}`,
    );
}

/** A forma ISO (`YYYY-MM-DD`) de um dia. */
export function toIso(days: number): string {
    return new Date(days * DAY_MS).toISOString().slice(0, 10);
}

/** O ano de um dia. */
export function yearOf(days: number): number {
    return new Date(days * DAY_MS).getUTCFullYear();
}

/** O mesmo mês e dia `years` anos antes; 29 de fevereiro vira 28 quando preciso. */
export function minusYears(days: number, years: number): number {
    const date = new Date(days * DAY_MS);
    const year = date.getUTCFullYear() - years;
    const month = date.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)) / DAY_MS;
}
