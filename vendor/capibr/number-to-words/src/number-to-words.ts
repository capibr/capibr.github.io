import {
    CLASSES,
    HUNDREDS,
    ORDINAL_HUNDREDS,
    ORDINAL_TENS,
    ORDINAL_UNITS,
    TENS,
    UNITS,
} from './words.js';

/** Opções de `cardinal()`. */
export interface CardinalOptions {
    /** Formas femininas (uma, duas, duzentas) até os milhares; os milhões ficam no masculino. */
    readonly feminine?: boolean;
    /** Escreve 14 como "quatorze" em vez de "catorze" (as duas formas estão certas). */
    readonly alternateFourteen?: boolean;
}

/** Opções de `currency()`. */
export interface CurrencyOptions {
    /** Escreve 14 como "quatorze" em vez de "catorze" (as duas formas estão certas). */
    readonly alternateFourteen?: boolean;
}

/** Opções de `ordinal()`. */
export interface OrdinalOptions {
    /** Formas femininas: primeira, vigésima primeira. */
    readonly feminine?: boolean;
}

/** Um número inteiro como sinal e algarismos decimais, sem zeros à esquerda. */
interface Whole {
    readonly negative: boolean;
    readonly digits: string;
}

/** Até 999 quatrilhões (18 dígitos). */
const MAX_DIGITS = 18;

/** Até 1.999 (milésimo nonagésimo nono): acima disso as fontes consultadas não dão regra. */
const MAX_ORDINAL = 1999;

/**
 * Um número inteiro por extenso em português do Brasil, de zero a 999 quatrilhões
 * (10^18 - 1), os negativos com "menos". Aceita um `number` inteiro seguro, um `bigint` ou uma
 * string de dígitos ASCII com um sinal de menos opcional na frente.
 */
export function cardinal(value: number | bigint | string, options: CardinalOptions = {}): string {
    const whole = readWhole(value);
    if (whole.digits.length > MAX_DIGITS) {
        throw new RangeError('Up to 999 quatrilhões (18 digits).');
    }
    const words = spellCardinal(
        whole.digits,
        options.feminine === true,
        options.alternateFourteen === true,
    );
    return whole.negative ? `menos ${words}` : words;
}

/**
 * Um valor em reais por extenso. Um `number` ou `bigint` é um valor inteiro em centavos
 * (`currency(150)` é "um real e cinquenta centavos"); uma string é um valor em reais com até duas
 * casas decimais depois de ponto ou vírgula (`currency('1.50')`, `currency('1,5')`).
 */
export function currency(value: number | bigint | string, options: CurrencyOptions = {}): string {
    const { negative, reais, cents } = readMoney(value);
    const alternateFourteen = options.alternateFourteen === true;
    const parts: string[] = [];
    if (reais !== '0') {
        // Um milhão, bilhão... redondo é substantivo: "um milhão de reais". reais não tem zeros à
        // esquerda, então terminar em seis zeros quer dizer um número inteiro de milhões.
        const unit = reais === '1' ? 'real' : reais.endsWith('000000') ? 'de reais' : 'reais';
        parts.push(`${spellCardinal(reais, false, alternateFourteen)} ${unit}`);
    }
    if (cents !== '0') {
        parts.push(
            `${spellCardinal(cents, false, alternateFourteen)} ${cents === '1' ? 'centavo' : 'centavos'}`,
        );
    }
    const words = parts.length === 0 ? 'zero reais' : parts.join(' e ');
    return negative ? `menos ${words}` : words;
}

/** Um número ordinal por extenso, de 1 (primeiro) a 1.999 (milésimo nonagésimo nono). */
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
    // Toda palavra ordinal termina em "o"; a feminina termina em "a".
    const gendered =
        options.feminine === true ? words.map((word) => `${word.slice(0, -1)}a`) : words;
    return gendered.join(' ');
}

function spellCardinal(digits: string, feminine: boolean, alternateFourteen: boolean): string {
    if (digits === '0') {
        return 'zero';
    }
    // Seis classes de três dígitos, dos quatrilhões até as unidades.
    const classes = digits.padStart(MAX_DIGITS, '0').match(/\d{3}/g) as string[];
    let words = '';
    classes.forEach((text, i) => {
        const group = Number(text);
        if (group === 0) {
            return;
        }
        // 0 para as unidades, 1 para os milhares, 2 para os milhões...
        const scale = classes.length - 1 - i;
        let part: string;
        if (scale === 0) {
            part = upToThousand(group, feminine, alternateFourteen);
        } else if (scale === 1) {
            part = group === 1 ? 'mil' : `${upToThousand(group, feminine, alternateFourteen)} mil`;
        } else {
            const [singular, plural] = CLASSES[scale - 2] as readonly [string, string];
            part = `${upToThousand(group, false, alternateFourteen)} ${group === 1 ? singular : plural}`;
        }
        // "e" antes de uma classe menor que cem ou de uma centena redonda (o algarismo das centenas
        // ou os dois últimos algarismos são zero): "mil e cem", "mil e cinquenta", "um milhão e
        // duzentos mil"; nos outros casos, nada: "mil duzentos e um".
        const joint = text[0] === '0' || text.slice(1) === '00' ? ' e ' : ' ';
        words = words === '' ? part : words + joint + part;
    });
    return words;
}

/** De 1 a 999. */
function upToThousand(n: number, feminine: boolean, alternateFourteen: boolean): string {
    if (n === 100) {
        return 'cem';
    }
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const words: string[] = [];
    if (hundreds > 0) {
        const word = HUNDREDS[hundreds] as string;
        // duzentos -> duzentas; cento não muda.
        words.push(feminine && hundreds > 1 ? `${word.slice(0, -2)}as` : word);
    }
    if (rest > 0) {
        words.push(belowHundred(rest, feminine, alternateFourteen));
    }
    return words.join(' e ');
}

/** De 1 a 99. */
function belowHundred(n: number, feminine: boolean, alternateFourteen: boolean): string {
    if (n < 20) {
        return unit(n, feminine, alternateFourteen);
    }
    const tens = TENS[Math.floor(n / 10)] as string;
    const units = n % 10;
    return units === 0 ? tens : `${tens} e ${unit(units, feminine, alternateFourteen)}`;
}

function unit(n: number, feminine: boolean, alternateFourteen: boolean): string {
    if (feminine && (n === 1 || n === 2)) {
        return n === 1 ? 'uma' : 'duas';
    }
    if (alternateFourteen && n === 14) {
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

function readMoney(value: unknown): Whole & { reais: string; cents: string } {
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

function split(digits: string): { reais: string; cents: string } {
    const padded = digits.padStart(3, '0');
    // digits não tem zeros à esquerda, então reais também não tem.
    const reais = padded.slice(0, -2);
    if (reais.length > MAX_DIGITS) {
        throw new RangeError('Up to 999 quatrilhões de reais (18 digits).');
    }
    return { reais, cents: String(Number(padded.slice(-2))) };
}

function whole(negative: boolean, raw: string): Whole {
    const digits = raw.replace(/^0+(?=\d)/, '');
    return { negative: negative && digits !== '0', digits };
}
