import { holidays } from '@capibr/holidays';
import { toDayNumber, toIsoDate, weekday } from './dates.js';

/** Opções comuns a todas as funções. */
export interface BusinessDayOptions {
    /**
     * Também fecha os feriados estaduais deste estado (caixa e espaços das pontas são ignorados).
     */
    readonly uf?: string | null;
    /** Também fecha os pontos facultativos federais. Padrão `false`. */
    readonly optional?: boolean;
}

/**
 * `true` quando `date` (uma string `yyyy-mm-dd` ou um `Date`, lido como data de calendário) é
 * dia útil: de segunda a sexta, não é feriado nacional nem feriado estadual de `options.uf` e,
 * com `options.optional`, não é ponto facultativo federal.
 */
export function isBusinessDay(date: string | Date, options: BusinessDayOptions = {}): boolean {
    return calendar(options)(toDayNumber(date));
}

/**
 * A data `amount` dias úteis depois de `date` (antes, quando `amount` é negativo); a própria
 * `date` nunca é contada, então `amount` 0 devolve `date` sem alteração.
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
    const isOpen = calendar(options);
    for (let left = Math.abs(amount); left > 0;) {
        day += step;
        if (isOpen(day)) {
            left--;
        }
    }
    return toIsoDate(day);
}

/**
 * Dias úteis de `start` a `end`: anda de `start` em direção a `end` e conta os dias úteis em
 * que pisa, deixando `start` de fora e contando `end`. A contagem é negativa quando `end` vem
 * antes de `start`. Assim `businessDaysBetween(d, addBusinessDays(d, n))` é `n` para qualquer `n`.
 */
export function businessDaysBetween(
    start: string | Date,
    end: string | Date,
    options: BusinessDayOptions = {},
): number {
    const last = toDayNumber(end);
    let day = toDayNumber(start);
    const step = Math.sign(last - day);
    const isOpen = calendar(options);
    let count = 0;
    while (day !== last) {
        day += step;
        if (isOpen(day)) {
            count += step;
        }
    }
    return count;
}

/** O primeiro dia útil depois de `date` (a própria data não entra). */
export function nextBusinessDay(date: string | Date, options: BusinessDayOptions = {}): string {
    return addBusinessDays(date, 1, options);
}

/**
 * Diz se um número de dia é dia útil sob `options`. Os dias fechados de cada ano saem de uma só
 * chamada a `holidays()` por ano, guardada enquanto a função vive (uma chamada de
 * `addBusinessDays()` ou `businessDaysBetween()`), para que intervalos de milhares de anos não
 * recalculem as regras de feriado a cada dia. Fora do intervalo de anos do `@capibr/holidays`,
 * `holidays()` lança o erro, como antes.
 */
function calendar(options: BusinessDayOptions): (day: number) => boolean {
    const uf = options.uf ?? null;
    const optional = options.optional === true;
    const closed = new Map<string, ReadonlySet<string>>();
    return (day) => {
        const dayOfWeek = weekday(day);
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            return false;
        }
        const date = toIsoDate(day);
        // O ano é tudo antes do último '-mm-dd' (o ano 10000 tem cinco dígitos).
        const year = date.slice(0, -6);
        let dates = closed.get(year);
        if (dates === undefined) {
            dates = new Set(
                holidays(Number(year), { uf })
                    .filter((holiday) => optional || holiday.type !== 'optional')
                    .map((holiday) => holiday.date),
            );
            closed.set(year, dates);
        }
        return !dates.has(date);
    };
}
