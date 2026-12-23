// Logic behind the holiday and business day tools on /ferramentas. It runs
// @capibr/feriados and @capibr/dias-uteis from the vendored source, so the
// tools show what the packages return. Dates are yyyy-mm-dd strings, as the
// packages take them and as <input type="date"> gives them.
import { easter, holidays, isHoliday, nextHoliday, type Holiday } from '@capibr/feriados';
import {
    addBusinessDays,
    businessDaysBetween,
    isBusinessDay,
    nextBusinessDay,
} from '@capibr/dias-uteis';

export { easter, holidays, isHoliday, nextHoliday };
export { addBusinessDays, businessDaysBetween, isBusinessDay, nextBusinessDay };

/** The years the packages accept. */
export const MIN_YEAR = 1950;
export const MAX_YEAR = 9999;

const WEEKDAYS = [
    'domingo',
    'segunda-feira',
    'terça-feira',
    'quarta-feira',
    'quinta-feira',
    'sexta-feira',
    'sábado',
];

export const HOLIDAY_TYPE_LABELS: Readonly<Record<string, string>> = {
    national: 'Feriado nacional',
    state: 'Feriado estadual',
    optional: 'Ponto facultativo',
};

/** The weekday of a yyyy-mm-dd date, in Portuguese ('sexta-feira'). */
export function weekdayOf(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);
    return WEEKDAYS[new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay()] as string;
}

/** '2026-04-21' as '21/04/2026'. */
export function brDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
}

/** '2026-04-21' as '21/04/2026, terça-feira'. */
export function longDate(iso: string): string {
    return `${brDate(iso)}, ${weekdayOf(iso)}`;
}

/** The options of the packages: no UF is null (an empty UF is unknown). */
function ufOption(uf: string): string | null {
    return uf === '' ? null : uf;
}

const DATE_ERROR = `Use uma data válida, de ${MIN_YEAR} a ${MAX_YEAR}.`;

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

function attempt<T>(run: () => T, error: string): Outcome<T> {
    try {
        return { ok: true, value: run() };
    } catch {
        return { ok: false, error };
    }
}

export interface HolidayRow {
    date: string;
    /** '21/04' */
    day: string;
    weekday: string;
    name: string;
    type: Holiday['type'];
    typeLabel: string;
    uf: string | null;
    law: string;
}

export interface HolidayList {
    rows: HolidayRow[];
    easter: string;
}

/**
 * The holidays of `year` (national, and the state's with `uf`), with the federal optional days
 * off when `withOptional` is true.
 */
export function listHolidays(
    year: number | string,
    uf: string,
    withOptional: boolean,
): Outcome<HolidayList> {
    const y = Number(year);
    if (!Number.isInteger(y) || y < MIN_YEAR || y > MAX_YEAR) {
        return { ok: false, error: `O ano vai de ${MIN_YEAR} a ${MAX_YEAR}.` };
    }
    return attempt(
        () => ({
            rows: holidays(y, { uf: ufOption(uf) })
                .filter((h) => withOptional || h.type !== 'optional')
                .map((h) => ({
                    date: h.date,
                    day: brDate(h.date).slice(0, 5),
                    weekday: weekdayOf(h.date),
                    name: h.name,
                    type: h.type,
                    typeLabel: HOLIDAY_TYPE_LABELS[h.type] ?? h.type,
                    uf: h.uf,
                    law: h.law,
                })),
            easter: easter(y),
        }),
        'Não deu para listar os feriados desse ano.',
    );
}

export interface DayCheck {
    /** isHoliday() with the same options. */
    holiday: boolean;
    /** The holiday or optional day off on that date, if any (with optional or not). */
    match: HolidayRow | null;
    business: boolean;
    next: Holiday;
}

/** What the packages say about one date: holiday, business day and the next holiday. */
export function checkDate(date: string, uf: string, withOptional: boolean): Outcome<DayCheck> {
    return attempt(() => {
        const options = { uf: ufOption(uf), optional: withOptional };
        const holiday = isHoliday(date, options);
        const business = isBusinessDay(date, options);
        const next = nextHoliday(date, options);
        const year = Number(date.slice(0, 4));
        const list = listHolidays(year, uf, true);
        const match = list.ok ? (list.value.rows.find((r) => r.date === date) ?? null) : null;
        return { holiday, match, business, next };
    }, DATE_ERROR);
}

/** `amount` business days after `date` (before it when negative). */
export function addDays(
    date: string,
    amount: number | string,
    uf: string,
    withOptional: boolean,
): Outcome<string> {
    const n = Number(amount);
    if (!Number.isInteger(n)) {
        return { ok: false, error: 'A quantidade de dias úteis é um número inteiro.' };
    }
    return attempt(
        () => addBusinessDays(date, n, { uf: ufOption(uf), optional: withOptional }),
        DATE_ERROR,
    );
}

/** The business days from `start` to `end` (start left out, end counted). */
export function countDays(
    start: string,
    end: string,
    uf: string,
    withOptional: boolean,
): Outcome<number> {
    return attempt(
        () => businessDaysBetween(start, end, { uf: ufOption(uf), optional: withOptional }),
        DATE_ERROR,
    );
}

/** Today in the visitor's calendar, as yyyy-mm-dd. */
export function todayIso(now: Date = new Date()): string {
    const pad = (n: number): string => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
