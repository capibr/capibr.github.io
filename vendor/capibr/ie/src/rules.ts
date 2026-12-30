import { phpTrim, type StateUf } from './state.js';

/**
 * Como um estado escreve a IE: as quantidades de dígitos aceitas, os dígitos iniciais
 * fixos (vazio quando não há) e o teste dos dígitos verificadores.
 *
 * {@link Ie} confere o tamanho, o prefixo e que os dígitos não são todos iguais antes de
 * chamar `check`, então `check` só recebe dígitos de um tamanho aceito. Ele recebe também
 * a entrada original, de que São Paulo precisa para distinguir o produtor rural (`P` na
 * frente) da IE comercial.
 *
 * @internal
 */
export interface StateRule {
    readonly lengths: readonly number[];
    readonly prefix: string;
    readonly check: (digits: string, raw: string) => boolean;
}

/** Soma de cada dígito inicial de `digits` vezes o seu peso (um peso por dígito). */
function weightedSum(digits: string, weights: readonly number[]): number {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
        sum += Number(digits[i]) * weights[i];
    }
    return sum;
}

/** Como {@link weightedSum}, mas soma os algarismos de cada produto (12 conta como 1 + 2): MG. */
function weightedDigitSum(digits: string, weights: readonly number[]): number {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
        const product = Number(digits[i]) * weights[i];
        sum += Math.floor(product / 10) + (product % 10);
    }
    return sum;
}

/** Pesos de `count + 1` a 2, um por dígito (8 dígitos: 9, 8, 7, 6, 5, 4, 3, 2). */
function descending(count: number): number[] {
    return Array.from({ length: count }, (_, i) => count + 1 - i);
}

/**
 * Pesos de 2 até `max` lidos da direita, recomeçando em 2, um por dígito
 * (11 dígitos até 9: 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2).
 */
function cyclic(count: number, max: number): number[] {
    return Array.from({ length: count }, (_, i) => 2 + ((count - 1 - i) % (max - 1)));
}

/** Módulo 11: resto 0 ou 1 dá 0; qualquer outro dá 11 menos o resto. */
function mod11(sum: number): number {
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
}

/** 11 menos o resto por 11, descartando a dezena (10 dá 0, 11 dá 1). */
function mod11DropTen(sum: number): number {
    return (11 - (sum % 11)) % 10;
}

/** Módulo 10: 10 menos o resto, e 0 quando o resto é 0. */
function mod10(sum: number): number {
    return (10 - (sum % 10)) % 10;
}

/** `true` quando `digits` termina com os dígitos verificadores dados, nessa ordem. */
function endsWith(digits: string, ...checkDigits: number[]): boolean {
    return digits.endsWith(checkDigits.join(''));
}

/** Um dígito verificador de módulo 11 no fim, sobre os dígitos anteriores, com os pesos dados. */
function lastMod11(digits: string, weights: readonly number[]): boolean {
    return endsWith(digits, mod11(weightedSum(digits, weights)));
}

/** Um dígito verificador de módulo 11 no fim, com pesos decrescentes até 2. */
function singleMod11(digits: string): boolean {
    return lastMod11(digits, descending(digits.length - 1));
}

/** AC e DF: dois dígitos verificadores de módulo 11, pesos de 2 a 9 a partir da direita. */
function acDf(digits: string): boolean {
    return endsWith(
        digits,
        mod11(weightedSum(digits, cyclic(11, 9))),
        mod11(weightedSum(digits, cyclic(12, 9))),
    );
}

/** AL: a soma ponderada vezes 10, módulo 11, em que 10 dá 0. */
function al(digits: string): boolean {
    return endsWith(digits, ((weightedSum(digits, descending(8)) * 10) % 11) % 10);
}

/**
 * AP: módulo 11 com duas constantes que dependem da faixa dos 8 primeiros dígitos.
 * De 03000001 a 03017000 soma 5; de 03017001 a 03019022 soma 9 e transforma um
 * resultado 11 em 1. Fora delas nada é somado e 11 dá 0.
 */
function ap(digits: string): boolean {
    const base = digits.slice(0, 8);
    const first = base >= '03000001' && base <= '03017000';
    const second = base >= '03017001' && base <= '03019022';
    const dv = 11 - ((weightedSum(digits, descending(8)) + (first ? 5 : second ? 9 : 0)) % 11);
    return endsWith(digits, dv === 11 ? Number(second) : dv % 10);
}

/**
 * BA: 8 ou 9 dígitos, dois dígitos verificadores; o segundo é calculado primeiro e o
 * primeiro sobre o corpo mais o segundo. O primeiro dígito (IE de 8 dígitos) ou o
 * segundo (IE de 9 dígitos) escolhe o módulo: 6, 7 ou 9 é módulo 11, qualquer outro é
 * módulo 10. Fonte: SINTEGRA, roteiro de crítica da IE da Bahia.
 */
function ba(digits: string): boolean {
    const length = digits.length;
    const useMod11 = '679'.includes(digits[length - 8]);
    const check = (value: string, weights: readonly number[]): number =>
        (useMod11 ? mod11 : mod10)(weightedSum(value, weights));
    const dv2 = check(digits, descending(length - 2));
    const dv1 = check(digits.slice(0, length - 2) + String(dv2), descending(length - 1));
    return endsWith(digits, dv1, dv2);
}

/**
 * GO: módulo 11, exceto que resto 1 dá 1 quando os 8 primeiros dígitos estão entre
 * 10103105 e 10119997.
 */
function go(digits: string): boolean {
    const sum = weightedSum(digits, descending(8));
    const base = digits.slice(0, 8);
    const special = sum % 11 === 1 && base >= '10103105' && base <= '10119997';
    return endsWith(digits, special ? 1 : mod11(sum));
}

/**
 * MG: o primeiro dígito verificador é módulo 10 sobre os algarismos dos produtos, com
 * pesos 1 e 2 alternados sobre os 11 primeiros dígitos depois de inserir um 0 após o
 * terceiro (por isso os pesos ficam 1, 2, 1 e depois 1, 2, 1, 2, ...). O segundo é
 * módulo 11 sobre os 12 primeiros dígitos, pesos de 2 a 11 a partir da direita.
 */
const MG_WEIGHTS = [1, 2, 1, 1, 2, 1, 2, 1, 2, 1, 2];

function mg(digits: string): boolean {
    return endsWith(
        digits,
        mod10(weightedDigitSum(digits, MG_WEIGHTS)),
        mod11(weightedSum(digits, cyclic(12, 11))),
    );
}

/** PE, formato de 14 dígitos (antigo CACEPE): pesos de 2 a 9 a partir da direita, depois 1 a 5. */
const PE_OLD_WEIGHTS = [5, 4, 3, 2, 1, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * PE: 9 dígitos (eFisco) com dois dígitos verificadores de módulo 11, ou os antigos 14
 * dígitos com um, em que um resultado acima de 9 descarta a dezena. Fonte: SINTEGRA,
 * roteiro de crítica da IE de Pernambuco.
 */
function pe(digits: string): boolean {
    if (digits.length === 14) {
        return endsWith(digits, mod11DropTen(weightedSum(digits, PE_OLD_WEIGHTS)));
    }
    return endsWith(
        digits,
        mod11(weightedSum(digits, descending(7))),
        mod11(weightedSum(digits, descending(8))),
    );
}

/** PR: dois dígitos verificadores de módulo 11, pesos de 2 a 7 a partir da direita. */
function pr(digits: string): boolean {
    return endsWith(
        digits,
        mod11(weightedSum(digits, cyclic(8, 7))),
        mod11(weightedSum(digits, cyclic(9, 7))),
    );
}

/**
 * RO: 14 dígitos ou os antigos 9, com um dígito verificador de 11 menos o resto por 11, e
 * um resultado 10 ou 11 descarta a dezena; nos 9 dígitos, o verificador cobre só os dígitos 4 a 8.
 */
function ro(digits: string): boolean {
    if (digits.length === 14) {
        return endsWith(digits, mod11DropTen(weightedSum(digits, cyclic(13, 9))));
    }
    return endsWith(digits, mod11DropTen(weightedSum(digits.slice(3), descending(5))));
}

/** RR: a soma ponderada (pesos de 1 a 8) módulo 9. */
const RR_WEIGHTS = [1, 2, 3, 4, 5, 6, 7, 8];

function rr(digits: string): boolean {
    return endsWith(digits, weightedSum(digits, RR_WEIGHTS) % 9);
}

/** SP: o resto da soma por 11 é o dígito verificador, e 10 dá 0. */
function spDigit(sum: number): number {
    return (sum % 11) % 10;
}

const SP_WEIGHTS = [1, 3, 4, 5, 6, 7, 8, 10];

/**
 * SP: 12 dígitos. O nono é um verificador sobre os 8 primeiros; a IE comercial tem um
 * segundo no fim, sobre os 11 primeiros. A IE de produtor rural começa com `P` (em
 * qualquer caixa, depois dos caracteres que o trim() do PHP remove) e tem só o primeiro.
 */
function sp(digits: string, raw: string): boolean {
    const first = digits[8] === String(spDigit(weightedSum(digits, SP_WEIGHTS)));
    if (/^[Pp]/.test(phpTrim(raw))) {
        return first;
    }
    return first && endsWith(digits, spDigit(weightedSum(digits, cyclic(11, 10))));
}

/**
 * TO: 9 dígitos com um dígito verificador de módulo 11, ou 11 dígitos cujos terceiro e
 * quarto são um código de tipo (01, 02, 03 ou 99) que fica fora do cálculo.
 */
function to(digits: string): boolean {
    if (digits.length === 9) {
        return singleMod11(digits);
    }
    return (
        ['01', '02', '03', '99'].includes(digits.slice(2, 4)) &&
        lastMod11(digits.slice(0, 2) + digits.slice(4), descending(8))
    );
}

/** A regra de cada estado, por UF. */
export const RULES: Readonly<Record<StateUf, StateRule>> = {
    RO: { lengths: [9, 14], prefix: '', check: ro },
    AC: { lengths: [13], prefix: '01', check: acDf },
    AM: { lengths: [9], prefix: '04', check: singleMod11 },
    RR: { lengths: [9], prefix: '', check: rr },
    PA: { lengths: [9], prefix: '15', check: singleMod11 },
    AP: { lengths: [9], prefix: '03', check: ap },
    TO: { lengths: [9, 11], prefix: '', check: to },
    MA: { lengths: [9], prefix: '12', check: singleMod11 },
    PI: { lengths: [9], prefix: '', check: singleMod11 },
    CE: { lengths: [9], prefix: '', check: singleMod11 },
    RN: { lengths: [9, 10], prefix: '20', check: singleMod11 },
    PB: { lengths: [9], prefix: '', check: singleMod11 },
    PE: { lengths: [9, 14], prefix: '', check: pe },
    AL: { lengths: [9], prefix: '24', check: al },
    SE: { lengths: [9], prefix: '', check: singleMod11 },
    BA: { lengths: [8, 9], prefix: '', check: ba },
    MG: { lengths: [13], prefix: '', check: mg },
    ES: { lengths: [9], prefix: '', check: singleMod11 },
    RJ: { lengths: [8], prefix: '', check: (digits) => lastMod11(digits, cyclic(7, 7)) },
    SP: { lengths: [12], prefix: '', check: sp },
    PR: { lengths: [10], prefix: '', check: pr },
    SC: { lengths: [9], prefix: '', check: singleMod11 },
    // RS: módulo 11 sobre os 9 primeiros dígitos, pesos 2, 9, 8, 7, 6, 5, 4, 3, 2.
    RS: { lengths: [10], prefix: '', check: (digits) => lastMod11(digits, cyclic(9, 9)) },
    MS: { lengths: [9], prefix: '28', check: singleMod11 },
    MT: { lengths: [11], prefix: '', check: (digits) => lastMod11(digits, cyclic(10, 9)) },
    GO: { lengths: [9], prefix: '', check: go },
    DF: { lengths: [13], prefix: '07', check: acDf },
};
