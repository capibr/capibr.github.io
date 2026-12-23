/**
 * Calendar dates as whole days since 1970-01-01 (UTC), the form the generators draw on.
 */

const DAY_MS = 86_400_000;

/** Today, in UTC. */
export function today(): number {
    return Math.floor(Date.now() / DAY_MS);
}

/**
 * Reads an ISO date (`YYYY-MM-DD`) of a real calendar day from year 1900 on.
 *
 * @throws {RangeError} When `value` is not such a date.
 */
export function parseDate(value: unknown): number {
    const [year, month, day] = String(value).split('-').map(Number) as [number, number, number];
    const days = Date.UTC(year, month - 1, day) / DAY_MS;
    // The ISO form of the day read must give back the input: that rejects other shapes
    // ('2026-1-01', '2026-01-01-01') and days that do not exist ('2026-02-30').
    if (year >= 1900 && Number.isInteger(days) && toIso(days) === value) {
        return days;
    }
    throw new RangeError(
        `gerador: the reference date must be a YYYY-MM-DD date from 1900 on, got ${JSON.stringify(value)}`,
    );
}

/** The ISO form (`YYYY-MM-DD`) of a day. */
export function toIso(days: number): string {
    return new Date(days * DAY_MS).toISOString().slice(0, 10);
}

/** The year of a day. */
export function yearOf(days: number): number {
    return new Date(days * DAY_MS).getUTCFullYear();
}

/** The same month and day `years` years earlier; 29 February becomes the 28th when needed. */
export function minusYears(days: number, years: number): number {
    const date = new Date(days * DAY_MS);
    const year = date.getUTCFullYear() - years;
    const month = date.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)) / DAY_MS;
}
