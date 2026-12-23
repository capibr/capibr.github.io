import {
    assertYear,
    formatDate,
    fromDayNumber,
    MAX_YEAR,
    parseDate,
    toDayNumber,
} from './dates.js';
import { easterDate } from './easter.js';
import { RULES, type Rule } from './rules.js';
import {
    UFS,
    type Holiday,
    type HolidayOptions,
    type HolidaysOptions,
    type HolidayType,
    type Uf,
} from './types.js';

/** What PHP's trim() removes: space, tab, line feed, carriage return, NUL and vertical tab. */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);

/** When two entries fall on the same date, the lower rank wins: a holiday beats a day off. */
const RANK: Readonly<Record<HolidayType, number>> = { national: 0, state: 1, optional: 2 };

/**
 * Every holiday and federal optional day off (ponto facultativo) of `year`, sorted by date: the
 * national ones, plus the state ones of `options.uf` when given. One entry per date: when two
 * rules fall on the same day, a national holiday beats a state one, which beats an optional day
 * off; between two of the same type, the one listed first in the rules wins.
 */
export function holidays(year: number, options: HolidaysOptions = {}): Holiday[] {
    assertYear(year);
    const uf = normalizeUf(options.uf);
    const easterDay = toDayNumber(easterDate(year));
    const found: { holiday: Holiday; day: number; rank: number }[] = [];
    for (const rule of RULES) {
        if (year < rule.since || (rule.uf !== null && rule.uf !== uf)) {
            continue;
        }
        const day = ruleDay(rule, year, easterDay);
        const date = formatDate(fromDayNumber(day));
        const holiday = { date, name: rule.name, type: rule.type, uf: rule.uf, law: rule.law };
        found.push({ holiday, day, rank: RANK[rule.type] });
    }
    // Array.prototype.sort is stable, so equal entries keep the order of the rules.
    found.sort((a, b) => a.day - b.day || a.rank - b.rank);
    const result: Holiday[] = [];
    for (const { holiday } of found) {
        if (result.at(-1)?.date !== holiday.date) {
            result.push(holiday);
        }
    }
    return result;
}

/**
 * True when `date` (a `yyyy-mm-dd` string or a `Date`, read as a calendar date) is a national
 * holiday, or a state holiday of `options.uf`. Optional days off count only with
 * `options.optional`.
 */
export function isHoliday(date: string | Date, options: HolidayOptions = {}): boolean {
    const day = parseDate(date);
    const iso = formatDate(day);
    return holidays(day.year, options).some(
        (holiday) => holiday.date === iso && counts(holiday, options),
    );
}

/**
 * The first holiday after `date` (the date itself is not included), with the same rules as
 * `isHoliday()`. Throws a RangeError when there is none up to the year 9999.
 */
export function nextHoliday(date: string | Date, options: HolidayOptions = {}): Holiday {
    const day = parseDate(date);
    const iso = formatDate(day);
    for (let year = day.year; year <= MAX_YEAR; year++) {
        for (const holiday of holidays(year, options)) {
            if (holiday.date > iso && counts(holiday, options)) {
                return holiday;
            }
        }
    }
    throw new RangeError(`No holiday after ${iso} up to the year ${MAX_YEAR}.`);
}

function counts(holiday: Holiday, options: HolidayOptions): boolean {
    return holiday.type !== 'optional' || options.optional === true;
}

function ruleDay(rule: Rule, year: number, easterDay: number): number {
    if (rule.easter === null) {
        return toDayNumber({ year, month: rule.month, day: rule.day });
    }
    return easterDay + rule.easter;
}

/**
 * Reads a state code: surrounding whitespace (the characters PHP's trim() removes) and the case
 * of ASCII letters are ignored, so both languages accept the same input. `null` and `undefined`
 * mean no state.
 */
function normalizeUf(value: unknown): Uf | null {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== 'string') {
        throw new TypeError('The UF must be a string.');
    }
    const code = trim(value).replace(/[a-z]/g, (letter) => letter.toUpperCase());
    const uf = UFS.find((candidate) => candidate === code);
    if (uf === undefined) {
        throw new RangeError(`Unknown UF ${JSON.stringify(value)}.`);
    }
    return uf;
}

function trim(value: string): string {
    // When the value is all whitespace, end ends below start and slice() returns ''.
    let start = 0;
    let end = value.length;
    while (TRIMMED.has(value.charAt(start))) {
        start++;
    }
    while (TRIMMED.has(value.charAt(end - 1))) {
        end--;
    }
    return value.slice(start, end);
}
