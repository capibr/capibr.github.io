import type { CardBrand } from '@capibr/cartao';

/** Sex of a generated person: `F` (feminino) or `M` (masculino). */
export type Sex = 'F' | 'M';

/** Kinds of PIX key a generated person can get (a person has no CNPJ). */
export type PessoaPixType = 'cpf' | 'email' | 'phone' | 'evp';

/** Options every generator takes. */
export interface GeradorOptions {
    /**
     * Same seed, same data, in TypeScript and in PHP. Any integer within ±(2^53 - 1); left
     * out, each call draws new data.
     */
    readonly seed?: number;
    /** When true, documents with a mask come masked (CPF, CNPJ, CEP, phones and others). */
    readonly formatted?: boolean;
    /**
     * The day dates and ages are counted from, as `YYYY-MM-DD` (year 1900 on); today (UTC)
     * when left out. Give it together with `seed` for data that does not change over time.
     */
    readonly referenceDate?: string;
}

/** Options of {@link pessoa}. */
export interface PessoaOptions extends GeradorOptions {
    /** State of residence (UF, any case); drawn when left out. */
    readonly uf?: string;
    /** Drawn when left out. */
    readonly sex?: Sex;
    /** Youngest age, 18 by default (18 to 100). */
    readonly minAge?: number;
    /** Oldest age, 80 by default (18 to 100, not below `minAge`). */
    readonly maxAge?: number;
    /** Kind of PIX key to add, built from the person's own data; none when left out. */
    readonly pix?: PessoaPixType;
}

/** Options of {@link empresa}. */
export interface EmpresaOptions extends GeradorOptions {
    /** State of the head office (UF, any case); drawn when left out. */
    readonly uf?: string;
    /** When true, the CNPJ is alphanumeric (the format the Receita Federal issues from 2026). */
    readonly alphanumeric?: boolean;
}

/** Options of {@link veiculo}. */
export interface VeiculoOptions extends GeradorOptions {
    /** When true, the plate uses the old layout (ABC1234) instead of Mercosul (ABC1D23). */
    readonly oldPlate?: boolean;
}

/** Options of {@link cartao}. */
export interface CartaoOptions extends GeradorOptions {
    /** Card brand, Visa by default. */
    readonly brand?: CardBrand;
}

/** A PIX key of a generated person. */
export interface PixKey {
    readonly type: PessoaPixType;
    /** The key as PIX takes it, unmasked (a phone key is `+55` and the number). */
    readonly key: string;
}

/** A fake person whose documents agree with each other and with the state. */
export interface Pessoa {
    readonly name: string;
    readonly sex: Sex;
    /** `YYYY-MM-DD`. */
    readonly birthDate: string;
    /** Age in whole years on the reference date. */
    readonly age: number;
    readonly cpf: string;
    /** Shape of an RG only: no state publishes a check digit that could be confirmed. */
    readonly rg: string;
    readonly cnh: string;
    /** Carries the code of `uf` in positions 9 and 10. */
    readonly tituloEleitor: string;
    readonly pis: string;
    readonly cns: string;
    readonly uf: string;
    /** Inside the CEP ranges of `uf`. */
    readonly cep: string;
    /** Landline with an area code of `uf`. */
    readonly phone: string;
    /** Mobile with the same area code. */
    readonly mobile: string;
    /** Built from the name, on a domain reserved for tests (`example.com`, `.net`, `.org`). */
    readonly email: string;
    readonly pix: PixKey | null;
}

/** A fake company whose documents agree with each other and with the state. */
export interface Empresa {
    /** Razão social. */
    readonly legalName: string;
    /** Nome fantasia. */
    readonly tradeName: string;
    readonly cnpj: string;
    /** Inscrição Estadual valid for `uf`, unmasked. */
    readonly ie: string;
    readonly uf: string;
    /** `YYYY-MM-DD`, from 30 days to about 40 years before the reference date. */
    readonly openingDate: string;
    readonly cep: string;
    readonly phone: string;
    /** On a subdomain of `example.com`, reserved for tests. */
    readonly email: string;
}

/** A fake vehicle. */
export interface Veiculo {
    readonly placa: string;
    readonly renavam: string;
    /** From 20 years before the reference year to the year after it. */
    readonly modelYear: number;
}

/** A fake payment card, for tests only: it passes Luhn but no issuer ever made it. */
export interface CartaoTeste {
    readonly number: string;
    readonly brand: CardBrand;
    /** `MM/YY`, one to eight years after the reference date. */
    readonly expiry: string;
}
