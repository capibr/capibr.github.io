import { isHoliday } from '@capibr/feriados';
import { toDayNumber, toIsoDate, weekday } from './dates.js';

/** Options shared by every function. */
export interface BusinessDayOptions {
    /** Also closes the state holidays of this state (case and surrounding spaces are ignored). */
    readonly uf?: string | null;
    /** Also closes the federal optional days off (pontos facultativos). Default `false`. */
    readonly optional?: boolean;
}

/**
 * True when `date` (a `yyyy-mm-dd` string or a `Date`, read as a calendar date) is a business
 * day: Monday to Friday, not a national holiday, not a state holiday of `options.uf` and, with
 * `options.optional`, not a federal optional day off.
 */
export function isBusinessDay(date: string | Date, options: BusinessDayOptions = {}): boolean {
    return isOpen(toDayNumber(date), options);
}

/**
 * The date `amount` business days after `date` (before it when `amount` is negative); `date`
 * itself is never counted, so `amount` 0 returns `date` unchanged.
 */
export function addBusinessDays(
    date: string | Date,
    amount: number,
    options: BusinessDayOptions = {},
): string {
    if (!Number.isSafeInteger(amount)) {
        throw new TypeError('The amount of business days must be an integer.');
    }
    let day = toDayNumber(date);
    const step = Math.sign(amount);
    for (let left = Math.abs(amount); left > 0;) {
        day += step;
        if (isOpen(day, options)) {
            left--;
        }
    }
    return toIsoDate(day);
}

/**
 * Business days from `start` to `end`: walks from `start` towards `end` and counts the business
 * days it steps on, leaving `start` out and counting `end`. The count is negative when `end`
 * comes before `start`. So `businessDaysBetween(d, addBusinessDays(d, n))` is `n` for any `n`.
 */
export function businessDaysBetween(
    start: string | Date,
    end: string | Date,
    options: BusinessDayOptions = {},
): number {
    const last = toDayNumber(end);
    let day = toDayNumber(start);
    const step = Math.sign(last - day);
    let count = 0;
    while (day !== last) {
        day += step;
        if (isOpen(day, options)) {
            count += step;
        }
    }
    return count;
}

/** The first business day after `date` (the date itself is not included). */
export function nextBusinessDay(date: string | Date, options: BusinessDayOptions = {}): string {
    return addBusinessDays(date, 1, options);
}

function isOpen(day: number, options: BusinessDayOptions): boolean {
    const dayOfWeek = weekday(day);
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return false;
    }
    return !isHoliday(toIsoDate(day), {
        uf: options.uf ?? null,
        optional: options.optional === true,
    });
}
