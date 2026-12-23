import { randomDigits, randomInt, ReasonCode, ValidationException } from '@capibr/core';
import { Cartao, type CardBrand } from '@capibr/cartao';
import { format as formatCep } from '@capibr/cep';
import { Cnh } from '@capibr/cnh';
import { Cnpj } from '@capibr/cnpj';
import { Cns } from '@capibr/cns';
import { Cpf, strip as stripCpf } from '@capibr/cpf';
import { all as allDdds } from '@capibr/ddd';
import { Ie } from '@capibr/ie';
import { Pis } from '@capibr/pis';
import { Pix } from '@capibr/pix';
import { Placa } from '@capibr/placa';
import { Renavam } from '@capibr/renavam';
import { Rg } from '@capibr/rg';
import { strip as stripTelefone, Telefone } from '@capibr/telefone';
import { TituloEleitor } from '@capibr/titulo-eleitor';
import { minusYears, parseDate, toIso, today, yearOf } from './dates.js';
import { withSeed } from './seed.js';
import {
    ACTIVITIES,
    CEP_RANGES,
    COMPANY_SUFFIXES,
    EMAIL_DOMAINS,
    FIRST_NAMES,
    FOLD,
    SURNAMES,
    TITULO_UF_CODES,
    UFS,
} from './tables.js';
import type {
    CartaoOptions,
    CartaoTeste,
    Empresa,
    EmpresaOptions,
    Pessoa,
    PessoaOptions,
    PessoaPixType,
    PixKey,
    Sex,
    Veiculo,
    VeiculoOptions,
} from './types.js';

const PESSOA_PIX_TYPES: readonly string[] = ['cpf', 'email', 'phone', 'evp'];

/** Runs `fn` with the draws of `seed`, or with fresh draws when there is no seed. */
function seeded<T>(seed: number | undefined, fn: () => T): T {
    return seed === undefined ? fn() : withSeed(seed, fn);
}

/** One item of `list`, drawn. */
function pick<T>(list: readonly T[]): T {
    return list[randomInt(0, list.length - 1)] as T;
}

/** The day dates are counted from: the given ISO date, or today. */
function referenceDay(value: string | undefined): number {
    return value === undefined ? today() : parseDate(value);
}

/** The given state, checked, or one drawn. */
function resolveUf(uf: unknown): string {
    if (uf === undefined) {
        return pick(UFS);
    }
    // ASCII-only uppercasing, as PHP's strtoupper() does.
    const value =
        typeof uf === 'string' ? uf.replace(/[a-z]/g, (c) => c.toUpperCase()) : String(uf);
    if (!UFS.includes(value)) {
        throw new ValidationException('gerador', ReasonCode.UnknownUf, value);
    }
    return value;
}

/** Lowercase ASCII form of a name of the tables, for e-mail addresses. */
function fold(value: string): string {
    return [...value.toLowerCase()].map((c) => FOLD[c] ?? c).join('');
}

/** A CEP inside the ranges of `uf`: each five-digit prefix of the ranges is equally likely. */
function cepFor(uf: string, formatted: boolean): string {
    const ranges = CEP_RANGES[uf] as readonly (readonly [number, number])[];
    let offset = randomInt(0, ranges.reduce((total, [low, high]) => total + high - low + 1, 0) - 1);
    let index = 0;
    let [low, high] = ranges[0] as readonly [number, number];
    while (offset > high - low) {
        offset -= high - low + 1;
        index++;
        [low, high] = ranges[index] as readonly [number, number];
    }
    const cep = String(low + offset).padStart(5, '0') + randomDigits(3);
    return formatted ? formatCep(cep) : cep;
}

/** The area codes whose own state is `uf` (61 belongs to DF, though it reaches Goiás too). */
function dddsOf(uf: string): string[] {
    return allDdds()
        .filter((entry) => entry.uf === uf)
        .map((entry) => entry.ddd);
}

/** A título de eleitor issued in `uf`: titles are drawn until one carries the state's code. */
function tituloFor(uf: string): string {
    const code = TITULO_UF_CODES[uf];
    let titulo: string;
    do {
        titulo = TituloEleitor.generate();
    } while (titulo.slice(8, 10) !== code);
    return titulo;
}

function checkSex(sex: unknown): Sex | undefined {
    if (sex !== undefined && sex !== 'F' && sex !== 'M') {
        throw new RangeError(`gerador: sex must be 'F' or 'M', got ${JSON.stringify(sex)}`);
    }
    return sex;
}

function checkAge(age: unknown, fallback: number): number {
    const value = (age === undefined ? fallback : age) as number;
    if (!Number.isInteger(value) || value < 18 || value > 100) {
        throw new RangeError(
            `gerador: ages must be integers from 18 to 100, got ${JSON.stringify(value)}`,
        );
    }
    return value;
}

function checkPix(pix: unknown): PessoaPixType | null {
    if (pix === undefined) {
        return null;
    }
    if (!PESSOA_PIX_TYPES.includes(pix as string)) {
        throw new RangeError(
            `gerador: pix must be 'cpf', 'email', 'phone' or 'evp', got ${JSON.stringify(pix)}`,
        );
    }
    return pix as PessoaPixType;
}

/**
 * A fake person: name, sex, birth date and age, CPF, RG, CNH, título de eleitor of the
 * state, PIS, CNS, CEP inside the state's ranges, landline and mobile with an area code of
 * the state, e-mail on a reserved domain and, when asked, a PIX key built from the same data.
 * Every document passes its own package's validation.
 *
 * @throws {ValidationException} With reason `unknown_uf` when `uf` is not a Brazilian state.
 * @throws {RangeError} When another option is out of range.
 */
export function pessoa(options: PessoaOptions = {}): Pessoa {
    const sex = checkSex(options.sex);
    const minAge = checkAge(options.minAge, 18);
    const maxAge = checkAge(options.maxAge, 80);
    if (minAge > maxAge) {
        throw new RangeError(`gerador: minAge (${minAge}) is above maxAge (${maxAge})`);
    }
    const pixType = checkPix(options.pix);
    const reference = referenceDay(options.referenceDate);
    const formatted = options.formatted === true;

    return seeded(options.seed, () => {
        const uf = resolveUf(options.uf);
        const chosenSex: Sex = sex ?? (randomInt(0, 1) === 0 ? 'F' : 'M');
        const firstName = pick(FIRST_NAMES[chosenSex]);
        const middle = randomInt(0, SURNAMES.length - 1);
        let last = randomInt(0, SURNAMES.length - 2);
        if (last >= middle) {
            last++;
        }
        const lastName = SURNAMES[last] as string;

        const age = randomInt(minAge, maxAge);
        const latest = minusYears(reference, age);
        const earliest = minusYears(reference, age + 1) + 1;
        const birth = earliest + randomInt(0, latest - earliest);

        const cpf = Cpf.generate(formatted);
        const rg = Rg.generate();
        const cnh = Cnh.generate();
        const tituloEleitor = tituloFor(uf);
        const pis = Pis.generate(formatted);
        const cns = Cns.generate(formatted);
        const cep = cepFor(uf, formatted);
        const ddd = pick(dddsOf(uf));
        const phone = Telefone.generate('landline', ddd, formatted);
        const mobile = Telefone.generate('mobile', ddd, formatted);
        const email = `${fold(firstName)}.${fold(lastName)}${randomInt(10, 99)}@${pick(EMAIL_DOMAINS)}`;

        let pix: PixKey | null = null;
        if (pixType !== null) {
            const keys: Record<PessoaPixType, () => string> = {
                cpf: () => stripCpf(cpf),
                email: () => email,
                phone: () => `+55${stripTelefone(mobile)}`,
                evp: () => Pix.generate('evp'),
            };
            pix = { type: pixType, key: keys[pixType]() };
        }

        return {
            name: `${firstName} ${SURNAMES[middle] as string} ${lastName}`,
            sex: chosenSex,
            birthDate: toIso(birth),
            age,
            cpf,
            rg,
            cnh,
            tituloEleitor,
            pis,
            cns,
            uf,
            cep,
            phone,
            mobile,
            email,
            pix,
        };
    });
}

/**
 * A fake company: razão social and nome fantasia, CNPJ (numeric or alphanumeric),
 * Inscrição Estadual valid for the state, opening date, CEP and landline of the state and an
 * e-mail on a subdomain of `example.com`.
 *
 * @throws {ValidationException} With reason `unknown_uf` when `uf` is not a Brazilian state.
 * @throws {RangeError} When another option is out of range.
 */
export function empresa(options: EmpresaOptions = {}): Empresa {
    const reference = referenceDay(options.referenceDate);
    const formatted = options.formatted === true;

    return seeded(options.seed, () => {
        const uf = resolveUf(options.uf);
        const surname = pick(SURNAMES);
        const activity = pick(ACTIVITIES);
        const legalName = `${surname} ${activity.legal} ${pick(COMPANY_SUFFIXES)}`;
        const tradeName = `${activity.trade} ${surname}`;
        const cnpj = Cnpj.generate(formatted, options.alphanumeric === true);
        const ie = Ie.generate(uf);
        const openingDate = toIso(reference - randomInt(30, 14_600));
        const cep = cepFor(uf, formatted);
        const phone = Telefone.generate('landline', pick(dddsOf(uf)), formatted);

        return {
            legalName,
            tradeName,
            cnpj,
            ie,
            uf,
            openingDate,
            cep,
            phone,
            email: `contato@${fold(tradeName).replace(/ /g, '-')}.example.com`,
        };
    });
}

/**
 * A fake vehicle: plate (Mercosul or old layout), RENAVAM and model year.
 *
 * @throws {RangeError} When an option is out of range.
 */
export function veiculo(options: VeiculoOptions = {}): Veiculo {
    const year = yearOf(referenceDay(options.referenceDate));
    const formatted = options.formatted === true;

    return seeded(options.seed, () => ({
        placa: Placa.generate(formatted, options.oldPlate === true),
        renavam: Renavam.generate(),
        modelYear: randomInt(year - 20, year + 1),
    }));
}

/**
 * A fake payment card for tests: a number of the brand that passes Luhn, and an expiry date.
 * No issuer made it, so it pays for nothing; use it only where a test needs a well-formed
 * number.
 *
 * @throws {RangeError} When `brand` is not a supported brand or another option is out of range.
 */
export function cartao(options: CartaoOptions = {}): CartaoTeste {
    const year = yearOf(referenceDay(options.referenceDate));
    const formatted = options.formatted === true;
    const brand: CardBrand = options.brand ?? 'visa';

    return seeded(options.seed, () => {
        const number = Cartao.generate(brand, formatted);
        const month = String(randomInt(1, 12)).padStart(2, '0');
        const expiryYear = String((year + randomInt(1, 8)) % 100).padStart(2, '0');
        return { number, brand, expiry: `${month}/${expiryYear}` };
    });
}
