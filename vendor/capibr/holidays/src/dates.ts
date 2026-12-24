import type { CalendarDate } from './types.js';

/** Primeiro ano com calendário completo sob a Lei nº 662/1949, a base dos feriados nacionais. */
export const MIN_YEAR = 1950;

/** Último ano que uma data yyyy-mm-dd comporta. */
export const MAX_YEAR = 9999;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `true` para um ano bissexto do calendário gregoriano. */
export function isLeapYear(year: number): boolean {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** Quantidade de dias de `month` (1 a 12) em `year`. */
export function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        return isLeapYear(year) ? 29 : 28;
    }
    return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** Lança exceção se `year` não for um inteiro de MIN_YEAR a MAX_YEAR. */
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
 * Lê uma data de calendário de uma string `yyyy-mm-dd` ou de um `Date`. O `Date` é lido com
 * ano, mês e dia locais (o que `getFullYear()`, `getMonth()` e `getDate()` devolvem), nunca
 * em UTC.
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

/** Escreve uma data como `yyyy-mm-dd`. */
export function formatDate(date: CalendarDate): string {
    return `${String(date.year).padStart(4, '0')}-${pad(date.month)}-${pad(date.day)}`;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

const DAY_MS = 86_400_000;

/** Dias desde 1970-01-01 de uma data do calendário gregoriano proléptico (sem fuso horário). */
export function toDayNumber(date: CalendarDate): number {
    return Date.UTC(date.year, date.month - 1, date.day) / DAY_MS;
}

/** O inverso de `toDayNumber()`. */
export function fromDayNumber(dayNumber: number): CalendarDate {
    const date = new Date(dayNumber * DAY_MS);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}
