/** Primeiro e último anos que o @capibr/holidays conhece. */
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
 * Lê uma data de calendário de uma string `yyyy-mm-dd` ou de um `Date` (com ano, mês e dia
 * locais) e devolve o número do dia (dias desde 1970-01-01, em UTC, para que nenhum fuso
 * horário o desloque).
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

/** A data `yyyy-mm-dd` de um número de dia, do ano 1000 em diante. */
export function toIsoDate(dayNumber: number): string {
    const date = new Date(dayNumber * DAY_MS);
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

/** Dia da semana de um número de dia: 0 é domingo, 6 é sábado. */
export function weekday(dayNumber: number): number {
    return new Date(dayNumber * DAY_MS).getUTCDay();
}
