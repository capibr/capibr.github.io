// Logic behind the test data generator on /ferramentas. It runs @capibr/gerador
// from the vendored source, so the tool shows what the package returns for the
// same options (and, with a seed, the same record as in TypeScript and PHP).
import { cartao, empresa, pessoa, veiculo, withSeed } from '@capibr/gerador';
import type {
    CartaoOptions,
    EmpresaOptions,
    PessoaOptions,
    PessoaPixType,
    Sex,
    VeiculoOptions,
} from '@capibr/gerador';
import type { CardBrand } from '@capibr/cartao';
import { literal } from './shared';
import { describeUf } from './ufs';

export { cartao, empresa, pessoa, veiculo, withSeed, literal };

export type GeradorKind = 'pessoa' | 'empresa' | 'veiculo' | 'cartao';

export const GERADOR_KINDS: readonly { value: GeradorKind; label: string }[] = [
    { value: 'pessoa', label: 'Pessoa' },
    { value: 'empresa', label: 'Empresa' },
    { value: 'veiculo', label: 'Veículo' },
    { value: 'cartao', label: 'Cartão de teste' },
];

export const SEX_OPTIONS: readonly { value: '' | Sex; label: string }[] = [
    { value: '', label: 'Sorteado' },
    { value: 'F', label: 'Feminino' },
    { value: 'M', label: 'Masculino' },
];

export const PIX_OPTIONS: readonly { value: '' | PessoaPixType; label: string }[] = [
    { value: '', label: 'Sem chave' },
    { value: 'cpf', label: 'CPF' },
    { value: 'email', label: 'E-mail' },
    { value: 'phone', label: 'Celular' },
    { value: 'evp', label: 'Aleatória' },
];

export const GERADOR_BRANDS: readonly { value: CardBrand; label: string }[] = [
    { value: 'visa', label: 'Visa' },
    { value: 'mastercard', label: 'Mastercard' },
    { value: 'amex', label: 'American Express' },
    { value: 'elo', label: 'Elo' },
    { value: 'hipercard', label: 'Hipercard' },
];

/** What the form of the tool holds. Empty strings mean "left out". */
export interface GeradorForm {
    kind: GeradorKind;
    /** State (pessoa and empresa), or '' to draw one. */
    uf: string;
    /** The seed as typed, or '' for fresh data. */
    seed: string;
    /** The reference date as YYYY-MM-DD, or '' for today. */
    referenceDate: string;
    formatted: boolean;
    sex: '' | Sex;
    pix: '' | PessoaPixType;
    alphanumeric: boolean;
    oldPlate: boolean;
    brand: CardBrand;
}

export function defaultForm(): GeradorForm {
    return {
        kind: 'pessoa',
        uf: '',
        seed: '',
        referenceDate: '',
        formatted: true,
        sex: '',
        pix: '',
        alphanumeric: false,
        oldPlate: false,
        brand: 'visa',
    };
}

/** The label of each field of the records, in pt-BR. */
export const FIELD_LABELS: Readonly<Record<string, string>> = {
    name: 'nome',
    sex: 'sexo',
    birthDate: 'nascimento',
    age: 'idade',
    cpf: 'CPF',
    rg: 'RG',
    cnh: 'CNH',
    tituloEleitor: 'título de eleitor',
    pis: 'PIS',
    cns: 'CNS',
    uf: 'UF',
    cep: 'CEP',
    phone: 'telefone fixo',
    mobile: 'celular',
    email: 'e-mail',
    pix: 'chave PIX',
    legalName: 'razão social',
    tradeName: 'nome fantasia',
    cnpj: 'CNPJ',
    ie: 'IE',
    openingDate: 'abertura',
    placa: 'placa',
    renavam: 'RENAVAM',
    modelYear: 'ano do modelo',
    number: 'número',
    brand: 'bandeira',
    expiry: 'validade',
};

export type GeradorRecord = Record<string, unknown>;

export type GeradorOutcome =
    { ok: true; record: GeradorRecord; json: string; call: string } | { ok: false; error: string };

/** The options the form gives to the generator of its kind, without the ones left out. */
export function optionsOf(form: GeradorForm): Record<string, unknown> {
    const options: Record<string, unknown> = {};
    const seed = form.seed.trim();
    if (seed !== '') options.seed = Number(seed);
    if (form.referenceDate !== '') options.referenceDate = form.referenceDate;
    if (form.formatted) options.formatted = true;
    if (form.kind === 'pessoa' || form.kind === 'empresa') {
        if (form.uf !== '') options.uf = form.uf;
    }
    if (form.kind === 'pessoa') {
        if (form.sex !== '') options.sex = form.sex;
        if (form.pix !== '') options.pix = form.pix;
    }
    if (form.kind === 'empresa' && form.alphanumeric) options.alphanumeric = true;
    if (form.kind === 'veiculo' && form.oldPlate) options.oldPlate = true;
    if (form.kind === 'cartao') options.brand = form.brand;
    return options;
}

/** The record the package gives for the form, or why it could not make one. */
export function generateRecord(form: GeradorForm): GeradorOutcome {
    const seed = form.seed.trim();
    if (seed !== '' && !/^-?\d{1,16}$/.test(seed)) {
        return {
            ok: false,
            error: 'A semente é um número inteiro, como 42, sem pontos nem vírgulas.',
        };
    }
    const options = optionsOf(form);
    let record: object;
    try {
        switch (form.kind) {
            case 'empresa':
                record = empresa(options as EmpresaOptions);
                break;
            case 'veiculo':
                record = veiculo(options as VeiculoOptions);
                break;
            case 'cartao':
                record = cartao(options as CartaoOptions);
                break;
            default:
                record = pessoa(options as PessoaOptions);
        }
    } catch (error) {
        const reason = (error as { reason?: string }).reason;
        return {
            ok: false,
            error:
                reason === 'unknown_uf'
                    ? 'O estado informado não é uma das 27 UFs.'
                    : 'Opção fora do intervalo: a semente vai de -(2^53 - 1) a 2^53 - 1, e a data de referência é de 1900 em diante.',
        };
    }
    const shown = Object.entries(options)
        .map(([key, value]) => `${key}: ${literal(value)}`)
        .join(', ');
    return {
        ok: true,
        record: record as GeradorRecord,
        json: JSON.stringify(record, null, 2),
        call: `${form.kind}(${shown ? `{ ${shown} }` : ''})`,
    };
}

/** A field of a record as the tool shows it. */
export function showField(key: string, value: unknown): string {
    if (value === null) return 'nenhuma';
    if (key === 'pix') {
        const pix = value as { type: string; key: string };
        return `${pix.key} (${PIX_OPTIONS.find((o) => o.value === pix.type)?.label ?? pix.type})`;
    }
    if (key === 'sex') return value === 'F' ? 'F (feminino)' : 'M (masculino)';
    if (key === 'uf') return describeUf(String(value));
    if (key === 'brand') {
        return GERADOR_BRANDS.find((b) => b.value === value)?.label ?? String(value);
    }
    return String(value);
}

/** The fields of a record in the order the package gives them, with their labels. */
export function recordFields(
    record: GeradorRecord,
): { key: string; label: string; value: string }[] {
    return Object.entries(record).map(([key, value]) => ({
        key,
        label: FIELD_LABELS[key] ?? key,
        value: showField(key, value),
    }));
}
