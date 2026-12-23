import type { CalendarDate } from './types.js';

/** First year with a full calendar under Lei nº 662/1949, the base of the national holidays. */
export const MIN_YEAR = 1950;

/** Last year a yyyy-mm-dd date can hold. */
export const MAX_YEAR = 9999;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for a leap year of the Gregorian calendar. */
export function isLeapYear(year: number): boolean {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** Number of days in `month` (1 to 12) of `year`. */
export function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        return isLeapYear(year) ? 29 : 28;
    }
    return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** Throws unless `year` is an integer from MIN_YEAR to MAX_YEAR. */
export function assertYear(year: unknown): asserts year is number {
    if (!Number.isInteger(year)) {
        throw new TypeError('The year must be an integer.');
    }
    const value = year as number;
    if (value < MIN_YEAR || value > MAX_YEAR) {
        throw new RangeError(`The year must be between ${MIN_YEAR} and ${MAX_YEAR}, got ${value}.`);
    }
}

/**
 * Reads a calendar date from a `yyyy-mm-dd` string or a `Date`. A `Date` is read with its local
 * year, month and day (what `getFullYear()`, `getMonth()` and `getDate()` return), never in UTC.
 */
export function parseDate(value: unknown): CalendarDate {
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
    assertYear(year);
    return { year, month, day };
}

/** Formats a date as `yyyy-mm-dd`. */
export function formatDate(date: CalendarDate): string {
    return `${String(date.year).padStart(4, '0')}-${pad(date.month)}-${pad(date.day)}`;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

const DAY_MS = 86_400_000;

/** Days since 1970-01-01 of a date of the proleptic Gregorian calendar (no time zone involved). */
export function toDayNumber(date: CalendarDate): number {
    return Date.UTC(date.year, date.month - 1, date.day) / DAY_MS;
}

/** The inverse of `toDayNumber()`. */
export function fromDayNumber(dayNumber: number): CalendarDate {
    const date = new Date(dayNumber * DAY_MS);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}
