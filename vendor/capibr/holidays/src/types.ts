/**
 * `national`: feriado nacional; `state`: feriado estadual; `optional`: ponto facultativo
 * federal, que não é feriado.
 */
export type HolidayType = 'national' | 'state' | 'optional';

/** Os 26 estados e o Distrito Federal, em ordem alfabética. */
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

/** Um feriado ou ponto facultativo numa data do calendário. */
export interface Holiday {
    /** A data do calendário, `yyyy-mm-dd`. */
    readonly date: string;
    readonly name: string;
    readonly type: HolidayType;
    /** O estado de um feriado estadual; `null` nos nacionais. */
    readonly uf: Uf | null;
    /** A base legal, como a fonte oficial a nomeia. */
    readonly law: string;
}

/** Opções de `holidays()`. */
export interface HolidaysOptions {
    /** Inclui os feriados deste estado (caixa e espaços das pontas são ignorados). */
    readonly uf?: string | null;
}

/** Opções de `isHoliday()` e `nextHoliday()`. */
export interface HolidayOptions extends HolidaysOptions {
    /** Também conta os pontos facultativos federais. Padrão `false`. */
    readonly optional?: boolean;
}

/** Uma data de calendário separada em partes. */
export interface CalendarDate {
    readonly year: number;
    readonly month: number;
    readonly day: number;
}
