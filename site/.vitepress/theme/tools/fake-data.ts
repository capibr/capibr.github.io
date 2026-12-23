// Lógica do gerador de dados de teste de /ferramentas. Roda o @capibr/fake-data a partir do
// código copiado em vendor, para a ferramenta mostrar o que o pacote devolve com as mesmas opções
// (e, com uma semente, o mesmo registro que nas quatro linguagens).
import { company, paymentCard, person, vehicle, withSeed } from '@capibr/fake-data';
import type {
    CompanyOptions,
    PaymentCardOptions,
    PersonOptions,
    PersonPixType,
    Sex,
    VehicleOptions,
} from '@capibr/fake-data';
import type { CardBrand } from '@capibr/payment-card';
import { literal } from './shared';
import { describeUf } from './ufs';

export { company, paymentCard, person, vehicle, withSeed, literal };

export type RecordKind = 'person' | 'company' | 'vehicle' | 'paymentCard';

export const RECORD_KINDS: readonly { value: RecordKind; label: string }[] = [
    { value: 'person', label: 'Pessoa' },
    { value: 'company', label: 'Empresa' },
    { value: 'vehicle', label: 'Veículo' },
    { value: 'paymentCard', label: 'Cartão de teste' },
];

export const SEX_OPTIONS: readonly { value: '' | Sex; label: string }[] = [
    { value: '', label: 'Sorteado' },
    { value: 'F', label: 'Feminino' },
    { value: 'M', label: 'Masculino' },
];

export const PIX_OPTIONS: readonly { value: '' | PersonPixType; label: string }[] = [
    { value: '', label: 'Sem chave' },
    { value: 'cpf', label: 'CPF' },
    { value: 'email', label: 'E-mail' },
    { value: 'phone', label: 'Celular' },
    { value: 'evp', label: 'Aleatória' },
];

export const RECORD_BRANDS: readonly { value: CardBrand; label: string }[] = [
    { value: 'visa', label: 'Visa' },
    { value: 'mastercard', label: 'Mastercard' },
    { value: 'amex', label: 'American Express' },
    { value: 'elo', label: 'Elo' },
    { value: 'hipercard', label: 'Hipercard' },
];

/** O que o formulário da ferramenta guarda. Textos vazios querem dizer "deixado de fora". */
export interface RecordForm {
    kind: RecordKind;
    /** Estado (pessoa e empresa), ou '' para sortear um. */
    uf: string;
    /** A semente como foi digitada, ou '' para dados novos. */
    seed: string;
    /** A data de referência como YYYY-MM-DD, ou '' para hoje. */
    referenceDate: string;
    formatted: boolean;
    sex: '' | Sex;
    pix: '' | PersonPixType;
    alphanumeric: boolean;
    oldPlate: boolean;
    brand: CardBrand;
}

export function defaultForm(): RecordForm {
    return {
        kind: 'person',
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

/** O rótulo de cada campo dos registros, em português. */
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
    pix: 'chave Pix',
    legalName: 'razão social',
    tradeName: 'nome fantasia',
    cnpj: 'CNPJ',
    ie: 'IE',
    openingDate: 'abertura',
    licensePlate: 'placa',
    renavam: 'RENAVAM',
    modelYear: 'ano do modelo',
    number: 'número',
    brand: 'bandeira',
    expiry: 'validade',
};

export type FakeRecord = Record<string, unknown>;

export type RecordOutcome =
    { ok: true; record: FakeRecord; json: string; call: string } | { ok: false; error: string };

/** As opções que o formulário passa ao gerador do seu tipo, sem as deixadas de fora. */
export function optionsOf(form: RecordForm): Record<string, unknown> {
    const options: Record<string, unknown> = {};
    const seed = form.seed.trim();
    if (seed !== '') options.seed = Number(seed);
    if (form.referenceDate !== '') options.referenceDate = form.referenceDate;
    if (form.formatted) options.formatted = true;
    if (form.kind === 'person' || form.kind === 'company') {
        if (form.uf !== '') options.uf = form.uf;
    }
    if (form.kind === 'person') {
        if (form.sex !== '') options.sex = form.sex;
        if (form.pix !== '') options.pix = form.pix;
    }
    if (form.kind === 'company' && form.alphanumeric) options.alphanumeric = true;
    if (form.kind === 'vehicle' && form.oldPlate) options.oldPlate = true;
    if (form.kind === 'paymentCard') options.brand = form.brand;
    return options;
}

/** O registro que o pacote devolve para o formulário, ou por que ele não conseguiu fazer um. */
export function generateRecord(form: RecordForm): RecordOutcome {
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
            case 'company':
                record = company(options as CompanyOptions);
                break;
            case 'vehicle':
                record = vehicle(options as VehicleOptions);
                break;
            case 'paymentCard':
                record = paymentCard(options as PaymentCardOptions);
                break;
            default:
                record = person(options as PersonOptions);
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
        record: record as FakeRecord,
        json: JSON.stringify(record, null, 2),
        call: `${form.kind}(${shown ? `{ ${shown} }` : ''})`,
    };
}

/** Um campo de um registro, como a ferramenta o mostra. */
function showField(key: string, value: unknown): string {
    if (value === null) return 'nenhuma';
    if (key === 'pix') {
        const pix = value as { type: string; key: string };
        return `${pix.key} (${PIX_OPTIONS.find((o) => o.value === pix.type)?.label ?? pix.type})`;
    }
    if (key === 'sex') return value === 'F' ? 'F (feminino)' : 'M (masculino)';
    if (key === 'uf') return describeUf(String(value));
    if (key === 'brand') {
        return RECORD_BRANDS.find((b) => b.value === value)?.label ?? String(value);
    }
    return String(value);
}

/** Os campos de um registro na ordem em que o pacote os devolve, com os seus rótulos. */
export function recordFields(record: FakeRecord): { key: string; label: string; value: string }[] {
    return Object.entries(record).map(([key, value]) => ({
        key,
        label: FIELD_LABELS[key] ?? key,
        value: showField(key, value),
    }));
}
