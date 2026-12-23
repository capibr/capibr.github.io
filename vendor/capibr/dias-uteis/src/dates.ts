/** First and last years @capibr/feriados knows. */
export const MIN_YEAR = 1950;
export const MAX_YEAR = 9999;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
    }
    return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/**
 * Reads a calendar date from a `yyyy-mm-dd` string or a `Date` (its local year, month and day)
 * and returns its day number (days since 1970-01-01, in UTC, so no time zone can move it).
 */
export function toDayNumber(value: unknown): number {
    let year: number;
    let month: number;
    let day: number;
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            throw new RangeError('Invalid Date.');
        }
        year = value.getFullYear();
        month = value.getMonth() + 1;
        day = value.getDate();
    } else if (typeof value === 'string') {
        const match = ISO_DATE.exec(value);
        if (match === null) {
            throw new RangeError(`Expected a date as yyyy-mm-dd, got ${JSON.stringify(value)}.`);
        }
        year = Number(match[1]);
        month = Number(match[2]);
        day = Number(match[3]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
            throw new RangeError(`${value} is not a calendar date.`);
        }
    } else {
        throw new TypeError('Expected a yyyy-mm-dd string or a Date.');
    }
    if (year < MIN_YEAR || year > MAX_YEAR) {
        throw new RangeError(`The year must be between ${MIN_YEAR} and ${MAX_YEAR}, got ${year}.`);
    }
    return Date.UTC(year, month - 1, day) / DAY_MS;
}

/** The `yyyy-mm-dd` date of a day number from year 1000 on. */
export function toIsoDate(dayNumber: number): string {
    const date = new Date(dayNumber * DAY_MS);
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

/** Day of the week of a day number: 0 is Sunday, 6 is Saturday. */
export function weekday(dayNumber: number): number {
    return new Date(dayNumber * DAY_MS).getUTCDay();
}
