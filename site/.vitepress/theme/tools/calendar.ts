// Lógica das ferramentas de feriados e dias úteis de /ferramentas. Roda o @capibr/holidays e o
// @capibr/business-days a partir do código copiado em vendor, para as ferramentas mostrarem o que
// os pacotes devolvem. As datas são textos yyyy-mm-dd, como os pacotes recebem e como o <input
// type="date"> entrega.
import { easter, holidays, isHoliday, nextHoliday, type Holiday } from '@capibr/holidays';
import {
    addBusinessDays,
    businessDaysBetween,
    isBusinessDay,
    nextBusinessDay,
} from '@capibr/business-days';

export { easter, holidays, isHoliday, nextHoliday };
export { addBusinessDays, businessDaysBetween, isBusinessDay, nextBusinessDay };

/** Os anos que os pacotes aceitam. */
const MIN_YEAR = 1950;
const MAX_YEAR = 9999;

const WEEKDAYS = [
    'domingo',
    'segunda-feira',
    'terça-feira',
    'quarta-feira',
    'quinta-feira',
    'sexta-feira',
    'sábado',
];

const HOLIDAY_TYPE_LABELS: Readonly<Record<string, string>> = {
    national: 'Feriado nacional',
    state: 'Feriado estadual',
    optional: 'Ponto facultativo',
};

/** O dia da semana de uma data yyyy-mm-dd, em português ('sexta-feira'). */
export function weekdayOf(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);
    return WEEKDAYS[new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay()] as string;
}

/** '2026-04-21' como '21/04/2026'. */
export function brDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
}

/** '2026-04-21' como '21/04/2026, terça-feira'. */
export function longDate(iso: string): string {
    return `${brDate(iso)}, ${weekdayOf(iso)}`;
}

/** As opções dos pacotes: nenhuma UF é null (uma UF vazia é desconhecida). */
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
 * Os feriados de `year` (os nacionais e, com `uf`, os do estado), com os pontos facultativos
 * federais quando `withOptional` é true.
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
    /** O isHoliday() com as mesmas opções. */
    holiday: boolean;
    /** O feriado ou ponto facultativo da data, se houver (com ou sem os facultativos). */
    match: HolidayRow | null;
    business: boolean;
    next: Holiday;
}

/** O que os pacotes dizem sobre uma data: feriado, dia útil e o próximo feriado. */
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

/** `amount` dias úteis depois de `date` (antes, quando é negativo). */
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

/** Os dias úteis de `start` a `end` (sem contar `start` e contando `end`). */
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

/** Hoje no calendário de quem visita, como yyyy-mm-dd. */
export function todayIso(now: Date = new Date()): string {
    const pad = (n: number): string => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
