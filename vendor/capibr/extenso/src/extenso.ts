import {
    CLASSES,
    HUNDREDS,
    ORDINAL_HUNDREDS,
    ORDINAL_TENS,
    ORDINAL_UNITS,
    TENS,
    UNITS,
} from './words.js';

/** Options of `numero()`. */
export interface NumeroOptions {
    /** Feminine forms (uma, duas, duzentas) up to the thousands; millions stay masculine. */
    readonly feminino?: boolean;
    /** Writes 14 as "quatorze" instead of "catorze" (both are correct). */
    readonly quatorze?: boolean;
}

/** Options of `moeda()`. */
export interface MoedaOptions {
    /** Writes 14 as "quatorze" instead of "catorze" (both are correct). */
    readonly quatorze?: boolean;
}

/** Options of `ordinal()`. */
export interface OrdinalOptions {
    /** Feminine forms: primeira, vigésima primeira. */
    readonly feminino?: boolean;
}

/** A whole number as its sign and its decimal digits, without leading zeros. */
interface Whole {
    readonly negative: boolean;
    readonly digits: string;
}

/** Up to 999 quatrilhões (18 digits). */
const MAX_DIGITS = 18;

/** Up to 1.999 (milésimo nonagésimo nono): above it the sources consulted give no rule. */
const MAX_ORDINAL = 1999;

/**
 * A whole number written out in Brazilian Portuguese, from zero to 999 quatrilhões (10^18 - 1),
 * negative ones with "menos". Takes a safe integer `number`, a `bigint` or a string of ASCII
 * digits with an optional leading minus sign.
 */
export function numero(value: number | bigint | string, options: NumeroOptions = {}): string {
    const whole = readWhole(value);
    if (whole.digits.length > MAX_DIGITS) {
        throw new RangeError('Up to 999 quatrilhões (18 digits).');
    }
    const words = cardinal(whole.digits, options.feminino === true, options.quatorze === true);
    return whole.negative ? `menos ${words}` : words;
}

/**
 * An amount of money in reais written out. A `number` or `bigint` is an integer amount of
 * centavos (`moeda(150)` is "um real e cinquenta centavos"); a string is an amount of reais with
 * up to two decimal places after a dot or a comma (`moeda('1.50')`, `moeda('1,5')`).
 */
export function moeda(value: number | bigint | string, options: MoedaOptions = {}): string {
    const { negative, reais, centavos } = readMoney(value);
    const quatorze = options.quatorze === true;
    const parts: string[] = [];
    if (reais !== '0') {
        // A round million, billion... is a noun: "um milhão de reais". reais has no leading
        // zeros, so ending in six zeros means a whole number of millions.
        const unit = reais === '1' ? 'real' : reais.endsWith('000000') ? 'de reais' : 'reais';
        parts.push(`${cardinal(reais, false, quatorze)} ${unit}`);
    }
    if (centavos !== '0') {
        parts.push(
            `${cardinal(centavos, false, quatorze)} ${centavos === '1' ? 'centavo' : 'centavos'}`,
        );
    }
    const words = parts.length === 0 ? 'zero reais' : parts.join(' e ');
    return negative ? `menos ${words}` : words;
}

/** An ordinal number written out, from 1 (primeiro) to 1.999 (milésimo nonagésimo nono). */
export function ordinal(value: number | bigint | string, options: OrdinalOptions = {}): string {
    const whole = readWhole(value);
    const n = Number(whole.digits);
    if (whole.negative || n < 1 || n > MAX_ORDINAL) {
        throw new RangeError(`An ordinal goes from 1 to ${MAX_ORDINAL}.`);
    }
    const words = [
        n >= 1000 ? 'milésimo' : '',
        ORDINAL_HUNDREDS[Math.floor(n / 100) % 10] as string,
        ORDINAL_TENS[Math.floor(n / 10) % 10] as string,
        ORDINAL_UNITS[n % 10] as string,
    ].filter((word) => word !== '');
    // Every ordinal word ends in "o"; the feminine ends in "a".
    const gendered =
        options.feminino === true ? words.map((word) => `${word.slice(0, -1)}a`) : words;
    return gendered.join(' ');
}

function cardinal(digits: string, feminino: boolean, quatorze: boolean): string {
    if (digits === '0') {
        return 'zero';
    }
    // Six classes of three digits, from the quatrilhões down to the units.
    const classes = digits.padStart(MAX_DIGITS, '0').match(/\d{3}/g) as string[];
    let words = '';
    classes.forEach((text, i) => {
        const group = Number(text);
        if (group === 0) {
            return;
        }
        // 0 for the units, 1 for the thousands, 2 for the millions...
        const scale = classes.length - 1 - i;
        let part: string;
        if (scale === 0) {
            part = upToThousand(group, feminino, quatorze);
        } else if (scale === 1) {
            part = group === 1 ? 'mil' : `${upToThousand(group, feminino, quatorze)} mil`;
        } else {
            const [singular, plural] = CLASSES[scale - 2] as readonly [string, string];
            part = `${upToThousand(group, false, quatorze)} ${group === 1 ? singular : plural}`;
        }
        // "e" before a class that is below one hundred or a round hundred (its hundreds digit or
        // its last two digits are zero): "mil e cem", "mil e cinquenta", "um milhão e duzentos
        // mil"; none otherwise: "mil duzentos e um".
        const joint = text[0] === '0' || text.slice(1) === '00' ? ' e ' : ' ';
        words = words === '' ? part : words + joint + part;
    });
    return words;
}

/** 1 to 999. */
function upToThousand(n: number, feminino: boolean, quatorze: boolean): string {
    if (n === 100) {
        return 'cem';
    }
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const words: string[] = [];
    if (hundreds > 0) {
        const word = HUNDREDS[hundreds] as string;
        // duzentos -> duzentas; cento does not change.
        words.push(feminino && hundreds > 1 ? `${word.slice(0, -2)}as` : word);
    }
    if (rest > 0) {
        words.push(belowHundred(rest, feminino, quatorze));
    }
    return words.join(' e ');
}

/** 1 to 99. */
function belowHundred(n: number, feminino: boolean, quatorze: boolean): string {
    if (n < 20) {
        return unit(n, feminino, quatorze);
    }
    const tens = TENS[Math.floor(n / 10)] as string;
    const units = n % 10;
    return units === 0 ? tens : `${tens} e ${unit(units, feminino, quatorze)}`;
}

function unit(n: number, feminino: boolean, quatorze: boolean): string {
    if (feminino && (n === 1 || n === 2)) {
        return n === 1 ? 'uma' : 'duas';
    }
    if (quatorze && n === 14) {
        return 'quatorze';
    }
    return UNITS[n] as string;
}

function readWhole(value: unknown): Whole {
    let text: string;
    if (typeof value === 'number') {
        if (!Number.isSafeInteger(value)) {
            throw new RangeError(`Expected a safe integer, got ${value}.`);
        }
        text = String(value);
    } else if (typeof value === 'bigint') {
        text = value.toString();
    } else if (typeof value === 'string') {
        text = value;
    } else {
        throw new TypeError('Expected a number, a bigint or a string of digits.');
    }
    const match = /^(-?)(\d+)$/.exec(text);
    if (match === null) {
        throw new RangeError(`Expected an integer, got ${JSON.stringify(text)}.`);
    }
    return whole(match[1] === '-', match[2] as string);
}

function readMoney(value: unknown): Whole & { reais: string; centavos: string } {
    if (typeof value === 'string') {
        const match = /^(-?)(\d+)(?:[.,](\d{1,2}))?$/.exec(value);
        if (match === null) {
            throw new RangeError(
                `Expected an amount like 1234.56 or 1234,56, got ${JSON.stringify(value)}.`,
            );
        }
        const { negative, digits } = whole(
            match[1] === '-',
            `${match[2]}${(match[3] ?? '').padEnd(2, '0')}`,
        );
        return { negative, digits, ...split(digits) };
    }
    const { negative, digits } = readWhole(value);
    return { negative, digits, ...split(digits) };
}

function split(digits: string): { reais: string; centavos: string } {
    const padded = digits.padStart(3, '0');
    // digits has no leading zeros, so neither has reais.
    const reais = padded.slice(0, -2);
    if (reais.length > MAX_DIGITS) {
        throw new RangeError('Up to 999 quatrilhões de reais (18 digits).');
    }
    return { reais, centavos: String(Number(padded.slice(-2))) };
}

function whole(negative: boolean, raw: string): Whole {
    const digits = raw.replace(/^0+(?=\d)/, '');
    return { negative: negative && digits !== '0', digits };
}
