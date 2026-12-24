/** Uma data `yyyy-mm-dd`: quatro dígitos de ano, dois de mês e dois de dia, só ASCII. */
const ISO_DATE = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;

/** Quantos dias tem o mês no calendário gregoriano proléptico. */
function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        return leap ? 29 : 28;
    }
    return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** Escreve ano, mês e dia como `yyyy-mm-dd`. */
function iso(year: number, month: number, day: number): string {
    const pad = (value: number, size: number): string => String(value).padStart(size, '0');
    return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/**
 * Lê a data de referência como `yyyy-mm-dd`: uma string nesse formato, um `Date` (lido com o
 * ano, o mês e o dia locais, nunca em UTC) ou, quando ela falta, o dia de hoje no fuso local.
 * Lança `RangeError` para uma string fora do formato, uma data que não existe no calendário, um
 * `Date` inválido ou um ano fora de 1 a 9999, e `TypeError` para qualquer outro tipo.
 *
 * @internal
 */
export function referenceDate(value: unknown): string {
    if (value === undefined) {
        return referenceDate(new Date());
    }
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            throw new RangeError('Invalid Date.');
        }
        const year = value.getFullYear();
        if (year < 1 || year > 9999) {
            throw new RangeError(`The year must be between 1 and 9999, got ${year}.`);
        }
        return iso(year, value.getMonth() + 1, value.getDate());
    }
    if (typeof value !== 'string') {
        throw new TypeError('Expected a yyyy-mm-dd string or a Date.');
    }
    const match = ISO_DATE.exec(value);
    if (match === null) {
        throw new RangeError(`Expected a date as yyyy-mm-dd, got "${value}".`);
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
        throw new RangeError(`${value} is not a calendar date.`);
    }
    return value;
}
