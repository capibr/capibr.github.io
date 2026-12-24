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

/**
 * O que o trim() do PHP remove: espaço, tabulação, quebra de linha, retorno de carro, NUL e
 * tabulação vertical.
 */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);

/**
 * Quando duas entradas caem na mesma data, vence a de menor posição: feriado vence ponto
 * facultativo.
 */
const RANK: Readonly<Record<HolidayType, number>> = { national: 0, state: 1, optional: 2 };

/**
 * Todos os feriados e pontos facultativos federais de `year`, em ordem de data: os nacionais
 * e, quando `options.uf` é dado, os estaduais dessa UF. Uma entrada por data: quando duas
 * regras caem no mesmo dia, o feriado nacional vence o estadual, que vence o ponto
 * facultativo; entre dois do mesmo tipo, vence o que vem primeiro nas regras.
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
    // Array.prototype.sort é estável, então entradas empatadas mantêm a ordem das regras.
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
 * `true` quando `date` (uma string `yyyy-mm-dd` ou um `Date`, lido como data de calendário) é
 * feriado nacional ou feriado estadual de `options.uf`. Os pontos facultativos só contam com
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
 * O primeiro feriado depois de `date` (a própria data não entra), com as mesmas regras de
 * `isHoliday()`. Lança RangeError quando não há nenhum até o ano 9999.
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
 * Lê a sigla de um estado: os espaços das pontas (os caracteres que o trim() do PHP remove) e
 * a caixa das letras ASCII são ignorados, para que todas as linguagens aceitem a mesma
 * entrada. `null` e `undefined` indicam nenhum estado.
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
    // Quando o valor é só espaço em branco, end termina abaixo de start e slice() devolve ''.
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
