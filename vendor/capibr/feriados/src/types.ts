/**
 * `national`: a national holiday (feriado nacional); `state`: a state holiday (feriado
 * estadual); `optional`: a federal optional day off (ponto facultativo), which is not a
 * holiday.
 */
export type HolidayType = 'national' | 'state' | 'optional';

/** The 26 states and the Federal District, in alphabetical order. */
export const UFS = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
] as const;

export type Uf = (typeof UFS)[number];

/** A holiday or optional day off on one calendar date. */
export interface Holiday {
    /** The calendar date, `yyyy-mm-dd`. */
    readonly date: string;
    readonly name: string;
    readonly type: HolidayType;
    /** The state of a state holiday; `null` for the national ones. */
    readonly uf: Uf | null;
    /** The legal basis, as the official source names it. */
    readonly law: string;
}

/** Options of `holidays()`. */
export interface HolidaysOptions {
    /** Adds the holidays of this state (case and surrounding spaces are ignored). */
    readonly uf?: string | null;
}

/** Options of `isHoliday()` and `nextHoliday()`. */
export interface HolidayOptions extends HolidaysOptions {
    /** Also counts the federal optional days off (pontos facultativos). Default `false`. */
    readonly optional?: boolean;
}

/** A calendar date split into its parts. */
export interface CalendarDate {
    readonly year: number;
    readonly month: number;
    readonly day: number;
}
