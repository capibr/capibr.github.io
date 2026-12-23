import { assertYear, formatDate } from './dates.js';
import type { CalendarDate } from './types.js';

/**
 * Easter Sunday of the Gregorian calendar: the "anonymous Gregorian algorithm" in Jean Meeus,
 * Astronomical Algorithms, 2nd ed., chapter 8, with its two steps f = (b + 8) / 25 and
 * g = (b - f + 1) / 3 folded into the equivalent g = (8b + 13) / 25.
 */
export function easterDate(year: number): CalendarDate {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const g = Math.floor((8 * b + 13) / 25);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return { year, month: Math.floor(n / 31), day: (n % 31) + 1 };
}

/** Easter Sunday of `year` as `yyyy-mm-dd` (years 1950 to 9999). */
export function easter(year: number): string {
    assertYear(year);
    return formatDate(easterDate(year));
}
