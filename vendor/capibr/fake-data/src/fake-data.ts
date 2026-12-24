import {
    normalizeUf,
    randomDigits,
    randomInt,
    ReasonCode,
    ValidationException,
} from '@capibr/core';
import { PaymentCard, type CardBrand } from '@capibr/payment-card';
import { format as formatCep } from '@capibr/cep';
import { Cnh } from '@capibr/cnh';
import { Cnpj } from '@capibr/cnpj';
import { Cns } from '@capibr/cns';
import { Cpf, strip as stripCpf } from '@capibr/cpf';
import { all as allDdds } from '@capibr/ddd';
import { Ie } from '@capibr/ie';
import { Pis } from '@capibr/pis';
import { Pix } from '@capibr/pix';
import { LicensePlate } from '@capibr/license-plate';
import { Renavam } from '@capibr/renavam';
import { Rg } from '@capibr/rg';
import { strip as stripPhone, Phone } from '@capibr/phone';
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
    Company,
    CompanyOptions,
    PaymentCardOptions,
    Person,
    PersonOptions,
    PersonPixType,
    PixKey,
    Sex,
    TestPaymentCard,
    Vehicle,
    VehicleOptions,
} from './types.js';

const PERSON_PIX_TYPES: readonly string[] = ['cpf', 'email', 'phone', 'evp'];

/** Roda `fn` com os sorteios de `seed`, ou com sorteios novos quando não há semente. */
function seeded<T>(seed: number | undefined, fn: () => T): T {
    return seed === undefined ? fn() : withSeed(seed, fn);
}

/** Um item de `list`, sorteado. */
function pick<T>(list: readonly T[]): T {
    return list[randomInt(0, list.length - 1)] as T;
}

/** O dia a partir do qual as datas são contadas: a data ISO dada, ou hoje. */
function referenceDay(value: string | undefined): number {
    return value === undefined ? today() : parseDate(value);
}

/** O estado dado, conferido, ou um sorteado. */
function resolveUf(uf: unknown): string {
    if (uf === undefined) {
        return pick(UFS);
    }
    // A regra de UF de todos os pacotes: normalizeUf() do @capibr/core.
    const value = String(uf);
    const code = normalizeUf(value);
    if (code === null) {
        // O erro traz o valor dado com as letras ASCII em maiúscula, como o strtoupper() do PHP.
        const shown = value.replace(/[a-z]/g, (c) => c.toUpperCase());
        throw new ValidationException('fake-data', ReasonCode.UnknownUf, shown);
    }
    return code;
}

/** Forma ASCII em minúsculas de um nome das tabelas, para os endereços de e-mail. */
function fold(value: string): string {
    return [...value.toLowerCase()].map((c) => FOLD[c] ?? c).join('');
}

/**
 * Um CEP dentro das faixas de `uf`: cada prefixo de cinco dígitos das faixas tem a mesma chance.
 */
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

/** Os códigos de área cujo estado é `uf` (o 61 é do DF, embora também chegue a Goiás). */
function dddsOf(uf: string): string[] {
    return allDdds()
        .filter((entry) => entry.uf === uf)
        .map((entry) => entry.ddd);
}

/** Um título de eleitor emitido em `uf`: sorteia títulos até sair um com o código do estado. */
function voterIdFor(uf: string): string {
    const code = TITULO_UF_CODES[uf];
    let voterId: string;
    do {
        voterId = TituloEleitor.generate();
    } while (voterId.slice(8, 10) !== code);
    return voterId;
}

function checkSex(sex: unknown): Sex | undefined {
    if (sex !== undefined && sex !== 'F' && sex !== 'M') {
        throw new RangeError(`fake-data: sex must be 'F' or 'M', got ${JSON.stringify(sex)}`);
    }
    return sex;
}

function checkAge(age: unknown, fallback: number): number {
    const value = (age === undefined ? fallback : age) as number;
    if (!Number.isInteger(value) || value < 18 || value > 100) {
        throw new RangeError(
            `fake-data: ages must be integers from 18 to 100, got ${JSON.stringify(value)}`,
        );
    }
    return value;
}

function checkPix(pix: unknown): PersonPixType | null {
    if (pix === undefined) {
        return null;
    }
    if (!PERSON_PIX_TYPES.includes(pix as string)) {
        throw new RangeError(
            `fake-data: pix must be 'cpf', 'email', 'phone' or 'evp', got ${JSON.stringify(pix)}`,
        );
    }
    return pix as PersonPixType;
}

/**
 * Uma pessoa fictícia: nome, sexo, data de nascimento e idade, CPF, RG, CNH, título de
 * eleitor do estado, PIS, CNS, CEP dentro das faixas do estado, telefone fixo e celular com
 * um código de área do estado, e-mail num domínio reservado e, quando pedida, uma chave PIX
 * montada com os mesmos dados. Todo documento passa na validação do próprio pacote.
 *
 * @throws {ValidationException} Com motivo `unknown_uf` quando `uf` não é um estado brasileiro.
 * @throws {RangeError} Quando outra opção está fora da faixa.
 */
export function person(options: PersonOptions = {}): Person {
    const sex = checkSex(options.sex);
    const minAge = checkAge(options.minAge, 18);
    const maxAge = checkAge(options.maxAge, 80);
    if (minAge > maxAge) {
        throw new RangeError(`fake-data: minAge (${minAge}) is above maxAge (${maxAge})`);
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
        const tituloEleitor = voterIdFor(uf);
        const pis = Pis.generate(formatted);
        const cns = Cns.generate(formatted);
        const cep = cepFor(uf, formatted);
        const ddd = pick(dddsOf(uf));
        const phone = Phone.generate('landline', ddd, formatted);
        const mobile = Phone.generate('mobile', ddd, formatted);
        const email = `${fold(firstName)}.${fold(lastName)}${randomInt(10, 99)}@${pick(EMAIL_DOMAINS)}`;

        let pix: PixKey | null = null;
        if (pixType !== null) {
            const keys: Record<PersonPixType, () => string> = {
                cpf: () => stripCpf(cpf),
                email: () => email,
                phone: () => `+55${stripPhone(mobile)}`,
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
 * Uma empresa fictícia: razão social e nome fantasia, CNPJ (numérico ou alfanumérico),
 * Inscrição Estadual válida para o estado, data de abertura, CEP e telefone fixo do estado e
 * um e-mail num subdomínio de `example.com`.
 *
 * @throws {ValidationException} Com motivo `unknown_uf` quando `uf` não é um estado brasileiro.
 * @throws {RangeError} Quando outra opção está fora da faixa.
 */
export function company(options: CompanyOptions = {}): Company {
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
        const phone = Phone.generate('landline', pick(dddsOf(uf)), formatted);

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
 * Um veículo fictício: placa (layout Mercosul ou antigo), RENAVAM e ano do modelo.
 *
 * @throws {RangeError} Quando uma opção está fora da faixa.
 */
export function vehicle(options: VehicleOptions = {}): Vehicle {
    const year = yearOf(referenceDay(options.referenceDate));
    const formatted = options.formatted === true;

    return seeded(options.seed, () => ({
        licensePlate: LicensePlate.generate(formatted, options.oldPlate === true),
        renavam: Renavam.generate(),
        modelYear: randomInt(year - 20, year + 1),
    }));
}

/**
 * Um cartão de pagamento fictício para testes: um número da bandeira que passa no Luhn e uma
 * data de validade. Nenhum emissor o criou, então não paga nada; use só onde um teste precisa
 * de um número bem formado.
 *
 * @throws {RangeError} Quando `brand` não é uma bandeira suportada ou outra opção está fora da
 *   faixa.
 */
export function paymentCard(options: PaymentCardOptions = {}): TestPaymentCard {
    const year = yearOf(referenceDay(options.referenceDate));
    const formatted = options.formatted === true;
    const brand: CardBrand = options.brand ?? 'visa';

    return seeded(options.seed, () => {
        const number = PaymentCard.generate(brand, formatted);
        const month = String(randomInt(1, 12)).padStart(2, '0');
        const expiryYear = String((year + randomInt(1, 8)) % 100).padStart(2, '0');
        return { number, brand, expiry: `${month}/${expiryYear}` };
    });
}
