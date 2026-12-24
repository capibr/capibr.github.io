import { assertYear, formatDate } from './dates.js';
import type { CalendarDate } from './types.js';

/**
 * Domingo de Páscoa do calendário gregoriano: o "algoritmo gregoriano anônimo" de Jean Meeus,
 * Astronomical Algorithms, 2ª ed., capítulo 8, com os dois passos f = (b + 8) / 25 e
 * g = (b - f + 1) / 3 reunidos no equivalente g = (8b + 13) / 25.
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

/** Domingo de Páscoa de `year` como `yyyy-mm-dd` (anos de 1950 a 9999). */
export function easter(year: number): string {
    assertYear(year);
    return formatDate(easterDate(year));
}
