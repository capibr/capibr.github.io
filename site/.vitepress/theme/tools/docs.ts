// Lógica dos cartões compactos de validador e gerador de /ferramentas, para os pacotes que têm a
// forma de documento (validate, format e generate): cnh, renavam, license-plate, titulo-eleitor,
// certidao, pis, cns, payment-card, cep, boleto, pix-copia-e-cola, chave-nfe, phone e rg. Roda cada
// biblioteca a partir do código copiado em vendor (veja tools/cpf.ts), para os cartões mostrarem o
// que os pacotes devolvem.
import * as boleto from '@capibr/boleto';
import * as cep from '@capibr/cep';
import * as certidao from '@capibr/certidao';
import * as chaveNfe from '@capibr/chave-nfe';
import * as cnh from '@capibr/cnh';
import * as cnpj from '@capibr/cnpj';
import * as cns from '@capibr/cns';
import * as cpf from '@capibr/cpf';
import * as licensePlate from '@capibr/license-plate';
import * as paymentCard from '@capibr/payment-card';
import * as phone from '@capibr/phone';
import * as pis from '@capibr/pis';
import * as pixCopiaECola from '@capibr/pix-copia-e-cola';
import * as renavam from '@capibr/renavam';
import * as rg from '@capibr/rg';
import * as tituloEleitor from '@capibr/titulo-eleitor';
import type { BoletoType } from '@capibr/boleto';
import type { DocumentMeta, ValidationResult } from '@capibr/core';
import type { CardBrand } from '@capibr/payment-card';
import type { PhoneType } from '@capibr/phone';
import type { PixKeyType } from '@capibr/pix';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';
import { describeUf } from './ufs';

export type DocId =
    | 'cnh'
    | 'renavam'
    | 'license-plate'
    | 'titulo-eleitor'
    | 'certidao'
    | 'pis'
    | 'cns'
    | 'payment-card'
    | 'cep'
    | 'boleto'
    | 'pix-copia-e-cola'
    | 'chave-nfe'
    | 'phone'
    | 'rg';

export interface DocOption {
    value: string;
    label: string;
}

/** O que o gerador de um cartão precisa: uma caixa de máscara, uma escolha, as duas ou nenhuma. */
export interface GenerateOptions {
    formatted: boolean;
    /** O valor escolhido na escolha do cartão (padrão da placa, bandeira do cartão), se houver. */
    choice: string;
}

/** O que o validador de um cartão passa ao pacote além do valor (só o RG recebe alguma coisa). */
export interface CheckOptions {
    /** O estado emissor, ou '' para nenhum. */
    uf: string;
    /** Lê o número como Carteira de Identidade Nacional (o CPF). */
    cin: boolean;
}

const NO_CHECK: CheckOptions = { uf: '', cin: false };

export interface DocTool {
    id: DocId;
    /** Nome curto, como no veredito ('CNH válida'). */
    label: string;
    /** Se o veredito diz 'válido' ou 'válida'. */
    feminine: boolean;
    /** Rótulo do campo. */
    field: string;
    placeholder: string;
    /** True quando o valor é só de dígitos, para o teclado do celular. */
    numeric: boolean;
    /** Entradas de exemplo, tiradas do spec/<id>.json. */
    examples: readonly string[];
    /** Nomes curtos para os chips de exemplo, quando as entradas são longas demais para mostrar. */
    exampleLabels?: readonly string[];
    /** Mostra uma área de texto no lugar do campo de uma linha (o BR Code longo). */
    multiline?: boolean;
    /** As opções do validador, quando o pacote recebe alguma (o RG). */
    check?: { ufLabel: string; cinLabel: string };
    /** Rótulo da caixa de máscara do gerador; ausente quando o documento não tem máscara. */
    maskLabel?: string;
    /** Uma escolha que o gerador recebe, com a primeira opção como padrão. */
    choice?: { label: string; options: readonly DocOption[] };
    /** Texto do botão do gerador. */
    generateLabel: string;
    /** Uma linha abaixo do gerador, quando os valores gerados precisam de uma. */
    generateNote?: string;
    /**
     * Mostra essa linha como aviso (os números de cartão, que nunca podem passar por verdadeiros).
     */
    generateWarning?: boolean;
}

/** Os grupos da página das ferramentas, em ordem, com os cartões de cada um. */
export const DOC_GROUPS: readonly { title: string; ids: readonly DocId[] }[] = [
    { title: 'Documentos pessoais', ids: ['titulo-eleitor', 'certidao', 'rg'] },
    { title: 'Veículos', ids: ['cnh', 'renavam', 'license-plate'] },
    { title: 'Saúde e trabalho', ids: ['pis', 'cns'] },
    { title: 'Pagamentos', ids: ['payment-card', 'boleto', 'pix-copia-e-cola'] },
    { title: 'Fiscal', ids: ['chave-nfe'] },
    { title: 'Endereço e telefone', ids: ['cep', 'phone'] },
];

export const PLATE_LAYOUTS: readonly DocOption[] = [
    { value: 'mercosul', label: 'Mercosul (ABC1D23)' },
    { value: 'old', label: 'Antiga (ABC-1234)' },
];

export const CARD_BRANDS: readonly { value: CardBrand; label: string }[] = [
    { value: 'visa', label: 'Visa' },
    { value: 'mastercard', label: 'Mastercard' },
    { value: 'amex', label: 'American Express' },
    { value: 'elo', label: 'Elo' },
    { value: 'hipercard', label: 'Hipercard' },
];

export const BOLETO_TYPES: readonly { value: BoletoType; label: string }[] = [
    { value: 'bank', label: 'Bancário (cobrança)' },
    { value: 'collection', label: 'Arrecadação (contas e tributos)' },
];

/** Os modelos do gerador; o valor '55a' é a NF-e com CNPJ alfanumérico. */
export const NFE_MODELS: readonly DocOption[] = [
    { value: '55', label: 'NF-e (55)' },
    { value: '55a', label: 'NF-e com CNPJ alfanumérico' },
    { value: '65', label: 'NFC-e (65)' },
    { value: '57', label: 'CT-e (57)' },
    { value: '67', label: 'CT-e OS (67)' },
    { value: '58', label: 'MDF-e (58)' },
    { value: '63', label: 'BP-e (63)' },
    { value: '64', label: 'GTV-e (64)' },
    { value: '66', label: 'NF3e (66)' },
    { value: '62', label: 'NFCom (62)' },
    { value: '75', label: 'NFAg (75)' },
    { value: '76', label: 'NFGas (76)' },
    { value: '99', label: 'DC-e (99)' },
];

export const PIX_CODE_KEY_TYPES: readonly { value: PixKeyType; label: string }[] = [
    { value: 'evp', label: 'Chave aleatória' },
    { value: 'email', label: 'E-mail' },
    { value: 'phone', label: 'Telefone' },
    { value: 'cpf', label: 'CPF' },
    { value: 'cnpj', label: 'CNPJ' },
];

export const PHONE_TYPES: readonly { value: PhoneType; label: string }[] = [
    { value: 'mobile', label: 'Celular' },
    { value: 'landline', label: 'Fixo' },
    { value: 'satellite', label: 'Satélite' },
    { value: 'toll_free', label: '0800 (gratuito)' },
    { value: 'shared_cost', label: '0300 ou 0303 (custo compartilhado)' },
    { value: 'donation', label: '0500 (doação)' },
    { value: 'premium_rate', label: '0900 (tarifa especial)' },
    { value: 'emergency', label: 'Emergência' },
    { value: 'public_utility', label: 'Utilidade pública' },
];

export const RG_KINDS: readonly DocOption[] = [
    { value: 'rg', label: 'RG (só o formato)' },
    { value: 'cin', label: 'CIN (um CPF válido)' },
];

/**
 * Alguns códigos de banco (COMPE) do boleto bancário, para dar o nome do banco no cartão. O pacote
 * devolve só o código; a lista completa está no @capibr/banks, que a página só baixa na consulta
 * de bancos, para o cartão do boleto continuar leve.
 */
export const BANK_NAMES: Readonly<Record<string, string>> = {
    '001': 'Banco do Brasil',
    '033': 'Santander',
    '041': 'Banrisul',
    '070': 'BRB',
    '077': 'Banco Inter',
    '104': 'Caixa Econômica Federal',
    '237': 'Bradesco',
    '260': 'Nu Pagamentos (Nubank)',
    '336': 'C6 Bank',
    '341': 'Itaú Unibanco',
    '422': 'Safra',
    '748': 'Sicredi',
    '756': 'Sicoob',
};

export const DOC_TOOLS: Readonly<Record<DocId, DocTool>> = {
    cnh: {
        id: 'cnh',
        label: 'CNH',
        feminine: true,
        field: 'Número de registro da CNH',
        placeholder: '00000000000',
        numeric: true,
        examples: ['225.227.915-08', '22522791509', '11111111111', '2252279150'],
        generateLabel: 'Gerar CNH',
    },
    renavam: {
        id: 'renavam',
        label: 'RENAVAM',
        feminine: false,
        field: 'RENAVAM',
        placeholder: '00000000000',
        numeric: true,
        examples: ['60390908553', '34.118.026-873', '60390908550', '390908553'],
        generateLabel: 'Gerar RENAVAM',
    },
    'license-plate': {
        id: 'license-plate',
        label: 'Placa',
        feminine: true,
        field: 'Placa',
        placeholder: 'ABC1D23 ou ABC-1234',
        numeric: false,
        examples: ['BRA1A23', 'ABC-1234', 'BRA1AA3', 'BRA1A2'],
        maskLabel: 'Com hífen na antiga',
        choice: { label: 'Padrão', options: PLATE_LAYOUTS },
        generateLabel: 'Gerar placa',
    },
    'titulo-eleitor': {
        id: 'titulo-eleitor',
        label: 'Título',
        feminine: false,
        field: 'Título de eleitor',
        placeholder: '0000 0000 0000',
        numeric: true,
        examples: ['1234 5678 1295', '123456781294', '123456780094', '1111 1111 1111'],
        generateLabel: 'Gerar título',
    },
    certidao: {
        id: 'certidao',
        label: 'Matrícula',
        feminine: true,
        field: 'Matrícula da certidão (32 dígitos)',
        placeholder: '000000 00 00 0000 0 00000 000 0000000 00',
        numeric: true,
        examples: [
            '001883 01 55 1987 1 00018 050 0000566 65',
            '00188301551987400018050000056615',
            '00188301551987100018050000056600',
            '123',
        ],
        generateLabel: 'Gerar matrícula',
    },
    pis: {
        id: 'pis',
        label: 'PIS',
        feminine: false,
        field: 'PIS, PASEP, NIS ou NIT',
        placeholder: '000.00000.00-0',
        numeric: true,
        examples: ['329.95061.58-9', '329.95061.58-0', '111.11111.11-1', '3299506158'],
        maskLabel: 'Formatado (000.00000.00-0)',
        generateLabel: 'Gerar PIS',
    },
    cns: {
        id: 'cns',
        label: 'CNS',
        feminine: false,
        field: 'Cartão Nacional de Saúde',
        placeholder: '000 0000 0000 0000',
        numeric: true,
        examples: [
            '100 0000 0006 0018',
            '700 0000 0000 0005',
            '700000000000004',
            '300000000000000',
        ],
        maskLabel: 'Formatado (000 0000 0000 0000)',
        generateLabel: 'Gerar CNS',
        generateNote: 'O gerador cria cartões provisórios, que começam com 7, 8 ou 9.',
    },
    'payment-card': {
        id: 'payment-card',
        label: 'Cartão',
        feminine: false,
        field: 'Número do cartão',
        placeholder: '0000 0000 0000 0000',
        numeric: true,
        examples: [
            '4111 1111 1111 1111',
            '6362970000457013',
            '3782 822463 10005',
            '4111111111111112',
        ],
        maskLabel: 'Agrupado como no cartão',
        choice: { label: 'Bandeira', options: CARD_BRANDS },
        generateLabel: 'Gerar número de teste',
        generateNote:
            'Só para testes: os números passam no Luhn e têm o começo da bandeira, mas não são cartões reais e nenhuma compra é aprovada com eles.',
        generateWarning: true,
    },
    cep: {
        id: 'cep',
        label: 'CEP',
        feminine: false,
        field: 'CEP',
        placeholder: '00000-000',
        numeric: true,
        examples: ['78000-000', '01310923', '78000-00', 'abcdefgh'],
        maskLabel: 'Formatado (00000-000)',
        generateLabel: 'Gerar CEP',
        generateNote: 'São 8 dígitos aleatórios: o CEP pode não existir nos Correios.',
    },
    boleto: {
        id: 'boleto',
        label: 'Boleto',
        feminine: false,
        field: 'Linha digitável ou código de barras',
        placeholder: '00000.00000 00000.000000 00000.000000 0 00000000000000',
        numeric: false,
        examples: [
            '03399.02827 03356.661243 57800.201014 8 20460000027371',
            '23797100100000000000031040031772002800952790',
            '83690000000-8 42500010987-5 65432109876-0 54321098765-6',
            '03399028280335666124357800201014820460000027371',
            '0339902827033566612435780020101482046000002737',
        ],
        exampleLabels: [
            'Bancário',
            'Código de barras',
            'Arrecadação',
            'Dígito errado',
            'Tamanho errado',
        ],
        maskLabel: 'Com máscara',
        choice: { label: 'Tipo', options: BOLETO_TYPES },
        generateLabel: 'Gerar boleto',
        generateNote:
            'Só para testes: os boletos passam na validação, mas os números são aleatórios e não correspondem a cobrança nenhuma.',
    },
    'pix-copia-e-cola': {
        id: 'pix-copia-e-cola',
        label: 'Pix copia e cola',
        feminine: false,
        field: 'Código Pix copia e cola (BR Code)',
        placeholder: '00020126...6304XXXX',
        numeric: false,
        multiline: true,
        examples: [
            '00020126360014br.gov.bcb.pix01148477327400010352040000530398654071234.565802BR5904Loja6009SAO PAULO62130509PEDIDO12363040563',
            '00020101021226700014br.gov.bcb.pix2548pix.example.com/8b3da2f39a4140d1a91abd93113bd4415204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***630464E4',
            '00020126460014br.gov.bcb.pix0114pix@bcb.gov.br0206Doação5204000053039865802BR5913Fulano de Tal6008BRASILIA61087007490062070503***63040721',
            '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3E',
            '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5926AAAAAAAAAAAAAAAAAAAAAAAAAA6008BRASILIA62070503***63047F19',
        ],
        exampleLabels: [
            'Estático com valor',
            'Dinâmico (URL)',
            'Com mensagem e CEP',
            'CRC errado',
            'Nome longo demais',
        ],
        choice: { label: 'Tipo da chave', options: PIX_CODE_KEY_TYPES },
        generateLabel: 'Gerar código',
        generateNote:
            'Só para testes: a chave é aleatória e não está no DICT, e o recebedor (FULANO DE TAL, BRASILIA) é fictício.',
    },
    'chave-nfe': {
        id: 'chave-nfe',
        label: 'Chave',
        feminine: true,
        field: 'Chave de acesso (44 posições)',
        placeholder: '0000 0000 0000 0000 0000 0000 0000 0000 0000 0000 0000',
        numeric: false,
        examples: [
            '5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615',
            '35260712ABC34501DE35550010000000011123456784',
            '51261284773274000103570010000123451234567898',
            '52060433009911002506550120000007800267301616',
            '00260184773274000103550010000000011000000011',
        ],
        exampleLabels: ['NF-e', 'CNPJ alfanumérico', 'CT-e', 'Dígito errado', 'UF inexistente'],
        maskLabel: 'Em blocos de 4',
        choice: { label: 'Modelo', options: NFE_MODELS },
        generateLabel: 'Gerar chave',
        generateNote:
            'Só para testes: as chaves passam na validação, mas são aleatórias e não correspondem a documento nenhum.',
    },
    phone: {
        id: 'phone',
        label: 'Telefone',
        feminine: false,
        field: 'Número de telefone',
        placeholder: '(00) 00000-0000',
        numeric: false,
        examples: [
            '(11) 98765-4321',
            '+55 (48) 3333-4444',
            '0800 123 4567',
            '190',
            '(20) 98765-4321',
            '(11) 1234-5678',
        ],
        maskLabel: 'Com máscara',
        choice: { label: 'Tipo', options: PHONE_TYPES },
        generateLabel: 'Gerar telefone',
        generateNote:
            'Os números são aleatórios, de DDD sorteado, e podem coincidir com o de uma pessoa real.',
    },
    rg: {
        id: 'rg',
        label: 'RG',
        feminine: false,
        field: 'RG ou CIN',
        placeholder: '00.000.000-0',
        numeric: false,
        examples: ['12.345.678-9', '12.345.678-X', '529.982.247-25', 'MG-12.345.678', '1234'],
        check: { ufLabel: 'Estado emissor', cinLabel: 'Ler como CIN (o número é o CPF)' },
        maskLabel: 'Com a máscara do CPF (CIN)',
        choice: { label: 'Documento', options: RG_KINDS },
        generateLabel: 'Gerar RG',
        generateNote:
            'O RG gerado é só formato: nenhum estado publica a regra do dígito verificador. A CIN gerada é um CPF válido.',
    },
};

interface Library {
    validate(value: string, check: CheckOptions): ValidationResult;
    format(value: string, check: CheckOptions): string;
    generate(options: GenerateOptions): string;
}

/** As opções de RG do pacote: nenhuma UF é null (uma UF vazia é unknown_uf). */
function rgOptions(check: CheckOptions): { uf: string | null; cin: boolean } {
    return { uf: check.uf === '' ? null : check.uf, cin: check.cin };
}

const LIBRARIES: Readonly<Record<DocId, Library>> = {
    cnh: { validate: cnh.validate, format: cnh.format, generate: () => cnh.generate() },
    renavam: {
        validate: renavam.validate,
        format: renavam.format,
        generate: () => renavam.generate(),
    },
    'license-plate': {
        validate: licensePlate.validate,
        format: licensePlate.format,
        generate: ({ formatted, choice }) => licensePlate.generate(formatted, choice === 'old'),
    },
    'titulo-eleitor': {
        validate: tituloEleitor.validate,
        format: tituloEleitor.format,
        generate: () => tituloEleitor.generate(),
    },
    certidao: {
        validate: certidao.validate,
        format: certidao.format,
        generate: () => certidao.generate(),
    },
    pis: { validate: pis.validate, format: pis.format, generate: (o) => pis.generate(o.formatted) },
    cns: { validate: cns.validate, format: cns.format, generate: (o) => cns.generate(o.formatted) },
    'payment-card': {
        validate: paymentCard.validate,
        format: paymentCard.format,
        generate: ({ formatted, choice }) =>
            paymentCard.generate((choice || 'visa') as CardBrand, formatted),
    },
    cep: { validate: cep.validate, format: cep.format, generate: (o) => cep.generate(o.formatted) },
    boleto: {
        validate: boleto.validate,
        format: boleto.format,
        generate: ({ formatted, choice }) =>
            boleto.generate((choice || 'bank') as BoletoType, formatted),
    },
    'pix-copia-e-cola': {
        validate: pixCopiaECola.validate,
        format: pixCopiaECola.format,
        generate: ({ choice }) => pixCopiaECola.generate((choice || 'evp') as PixKeyType),
    },
    'chave-nfe': {
        validate: chaveNfe.validate,
        format: chaveNfe.format,
        generate: ({ formatted, choice }) =>
            chaveNfe.generate((choice || '55').slice(0, 2), formatted, choice === '55a'),
    },
    phone: {
        validate: phone.validate,
        format: phone.format,
        generate: ({ formatted, choice }) =>
            phone.generate((choice || 'mobile') as PhoneType, null, formatted),
    },
    rg: {
        validate: (value, check) => rg.validate(value, rgOptions(check)),
        format: (value, check) => rg.format(value, rgOptions(check)),
        generate: ({ formatted, choice }) => rg.generate({ cin: choice === 'cin', formatted }),
    },
};

/**
 * Os códigos de estado do título de eleitor (dígitos 9 e 10), de 01 a 28, como na Resolução TSE nº
 * 23.659/2021. A biblioteca confere só o intervalo; a página dá o nome do estado.
 */
export const TITULO_STATES: readonly string[] = [
    'SP',
    'MG',
    'RJ',
    'RS',
    'BA',
    'PR',
    'CE',
    'PE',
    'SC',
    'GO',
    'MA',
    'PB',
    'PA',
    'ES',
    'PI',
    'RN',
    'AL',
    'MT',
    'MS',
    'DF',
    'SE',
    'AM',
    'RO',
    'AC',
    'AP',
    'RR',
    'TO',
    'ZZ',
];

const CERTIDAO_TYPES: Readonly<Record<string, string>> = {
    birth: 'Nascimento',
    marriage: 'Casamento',
    death: 'Óbito',
    stillbirth: 'Natimorto',
    other: 'Demais atos (livro E)',
};

export interface Fact {
    label: string;
    value: string;
}

const BOLETO_TYPE_NAMES: Readonly<Record<string, string>> = {
    bank: 'Bancário (cobrança)',
    collection: 'Arrecadação (contas, tributos e convênios)',
};

const PIX_KEY_NAMES: Readonly<Record<string, string>> = {
    cpf: 'CPF',
    cnpj: 'CNPJ',
    email: 'e-mail',
    phone: 'telefone',
    evp: 'chave aleatória',
};

/** '2028-01-04' como '04/01/2028'. */
function brDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
}

/** 27371 centavos como 'R$ 273,71'. */
export function brl(cents: number): string {
    const reais = Math.trunc(cents / 100)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `R$ ${reais},${String(cents % 100).padStart(2, '0')}`;
}

function boletoFacts(value: string): Fact[] {
    const info = boleto.parse(value);
    if (!info) return [];
    const facts: Fact[] = [{ label: 'tipo', value: BOLETO_TYPE_NAMES[info.type] ?? info.type }];
    if (info.type === 'bank') {
        const bank = BANK_NAMES[info.bankCode ?? ''];
        facts.push(
            { label: 'banco', value: bank ? `${info.bankCode} (${bank})` : `${info.bankCode}` },
            {
                label: 'vencimento',
                value: info.dueDate
                    ? `${brDate(info.dueDate)} (fator ${info.dueFactor})`
                    : `sem data (fator ${String(info.dueFactor).padStart(4, '0')})`,
            },
        );
    } else {
        facts.push({ label: 'segmento', value: `${info.segment} (${info.segmentName})` });
    }
    facts.push(
        {
            label: 'valor',
            value: info.amountInCents === null ? 'não informado' : brl(info.amountInCents),
        },
        { label: 'código de barras', value: info.barcode },
        { label: 'linha digitável', value: boleto.format(info.digitableLine) },
    );
    return facts;
}

/** O valor do campo 54 ('1234.56') em reais ('R$ 1.234,56'). */
function amountText(amount: string): string {
    const cents = reaisToCents(amount);
    return cents === null ? `R$ ${amount}` : brl(cents);
}

function pixCodeFacts(value: string): Fact[] {
    const info = pixCopiaECola.parse(value);
    if (!info) return [];
    const facts: Fact[] = [
        {
            label: 'tipo',
            value: info.type === 'static' ? 'Estático (com a chave)' : 'Dinâmico (com a URL)',
        },
    ];
    if (info.key !== null) {
        facts.push({
            label: 'chave',
            value: `${info.key} (${PIX_KEY_NAMES[info.keyType ?? ''] ?? info.keyType})`,
        });
    }
    if (info.url !== null) facts.push({ label: 'URL', value: info.url });
    facts.push(
        { label: 'recebedor', value: info.merchantName },
        { label: 'cidade', value: info.merchantCity },
        {
            label: 'valor',
            value:
                info.amount === null ? 'livre: quem paga digita o valor' : amountText(info.amount),
        },
        { label: 'txid', value: info.txid ?? 'sem identificador (***)' },
    );
    if (info.additionalInfo !== null) facts.push({ label: 'mensagem', value: info.additionalInfo });
    if (info.postalCode !== null) facts.push({ label: 'CEP', value: info.postalCode });
    if (info.pointOfInitiationMethod === '12') {
        facts.push({ label: 'uso', value: 'paga uma vez só (campo 01 igual a 12)' });
    }
    facts.push({ label: 'CRC', value: info.crc });
    return facts;
}

function chaveNfeFacts(value: string): Fact[] {
    const info = chaveNfe.parse(value);
    if (!info) return [];
    const issuer =
        info.issuerType === 'cnpj'
            ? `CNPJ ${cnpj.format(info.issuer)}`
            : `CPF ${cpf.format(info.issuer)}`;
    const facts: Fact[] = [
        { label: 'documento', value: `${info.modelName} (modelo ${info.model})` },
        { label: 'UF', value: `${describeUf(info.uf)}, código ${info.ufCode}` },
        { label: 'emissão', value: `${String(info.month).padStart(2, '0')}/${info.year}` },
        { label: 'emitente', value: issuer },
        { label: 'série', value: info.series },
        { label: 'número', value: info.number },
        { label: 'forma de emissão', value: info.emissionType },
    ];
    if (info.issuerKind !== null) facts.push({ label: 'tipo de emitente', value: info.issuerKind });
    if (info.site !== null) facts.push({ label: 'site autorizador', value: info.site });
    facts.push(
        { label: 'código numérico', value: info.numericCode },
        { label: 'dígito verificador', value: info.checkDigit },
    );
    return facts;
}

const PHONE_TYPE_NAMES: Readonly<Record<string, string>> = Object.fromEntries(
    PHONE_TYPES.map((t) => [t.value, t.label]),
);

function phoneFacts(value: string): Fact[] {
    const info = phone.info(value);
    if (!info) return [];
    const facts: Fact[] = [{ label: 'tipo', value: PHONE_TYPE_NAMES[info.type] ?? info.type }];
    if (info.ddd !== null) {
        facts.push(
            { label: 'DDD', value: info.ddd },
            { label: 'estado', value: describeUf(info.uf) },
            { label: 'E.164', value: phone.formatE164(value) },
        );
    }
    return facts;
}

function rgFacts(value: string, check: CheckOptions): Fact[] {
    const info = rg.info(value, rgOptions(check));
    if (!info) return [];
    const facts: Fact[] = [
        {
            label: 'documento',
            value: info.type === 'cin' ? 'CIN (Carteira de Identidade Nacional)' : 'RG',
        },
        {
            label: 'conferido',
            value: info.checked
                ? 'Sim: os dígitos verificadores do CPF'
                : 'Só o formato: nenhum estado publica o dígito verificador',
        },
    ];
    if (info.uf !== null) facts.push({ label: 'estado emissor', value: describeUf(info.uf) });
    return facts;
}

/** Fatos curtos sobre um valor válido, lidos do meta ou do próprio número. */
function factsOf(
    id: DocId,
    value: string,
    normalized: string,
    meta: DocumentMeta | null,
    check: CheckOptions,
): Fact[] {
    switch (id) {
        case 'boleto':
            return boletoFacts(value);
        case 'pix-copia-e-cola':
            return pixCodeFacts(value);
        case 'chave-nfe':
            return chaveNfeFacts(value);
        case 'phone':
            return phoneFacts(value);
        case 'rg':
            return rgFacts(value, check);
        case 'license-plate':
            return [
                { label: 'padrão', value: meta?.pattern === 'old' ? 'Antigo (cinza)' : 'Mercosul' },
            ];
        case 'cns':
            return [
                {
                    label: 'tipo',
                    value: meta?.type === 'definitive' ? 'Definitivo' : 'Provisório',
                },
            ];
        case 'payment-card': {
            const brand = CARD_BRANDS.find((b) => b.value === meta?.brand)?.label;
            return [{ label: 'bandeira', value: brand ?? 'Não identificada' }];
        }
        case 'certidao':
            return [
                {
                    label: 'certidão',
                    value: CERTIDAO_TYPES[meta?.type ?? ''] ?? 'Tipo de livro não identificado',
                },
                { label: 'ano do registro', value: normalized.slice(10, 14) },
            ];
        case 'titulo-eleitor': {
            const code = normalized.slice(8, 10);
            const uf = TITULO_STATES[Number(code) - 1];
            return [
                {
                    label: 'estado de emissão',
                    value: `${code} (${uf === 'ZZ' ? 'exterior' : uf})`,
                },
            ];
        }
        default:
            return [];
    }
}

export interface DocInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    meta: Record<string, unknown> | null;
    facts: Fact[];
}

export function inspectDoc(
    id: DocId,
    value: string,
    check: CheckOptions = NO_CHECK,
): DocInspection {
    const lib = LIBRARIES[id];
    const result = lib.validate(value, check);

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason(id, result.reason),
        normalized: result.normalized,
        formatted: lib.format(value, check),
        meta: compactMeta(result.meta),
        facts: result.valid ? factsOf(id, value, result.normalized, result.meta, check) : [],
    };
}

/** Gera `count` valores de `id` (entre 1 e 100) com as opções do cartão. */
export function generateDocs(id: DocId, count: number, options: GenerateOptions): string[] {
    const lib = LIBRARIES[id];
    return many(count, () => lib.generate(options));
}

/** As opções com que um cartão começa: com máscara e com a primeira opção da escolha. */
export function defaultOptions(id: DocId): GenerateOptions {
    const tool = DOC_TOOLS[id];
    return { formatted: true, choice: tool.choice?.options[0]?.value ?? '' };
}

export interface PixCodeInput {
    key: string;
    merchantName: string;
    merchantCity: string;
    /** O valor em reais como foi digitado ('10,50'), ou '' para valor livre. */
    amount: string;
    /** O identificador da transação, ou '' para nenhum (***). */
    txid: string;
    /** A mensagem para quem paga (26-02), ou ''. */
    additionalInfo: string;
}

export type PixCodeOutcome = { ok: true; code: string } | { ok: false; error: string };

/**
 * '10,50' ou '10.5' como 1050 centavos; null quando não é um valor positivo com até 2 casas
 * decimais.
 */
export function reaisToCents(amount: string): number | null {
    const match = /^(\d{1,11})(?:[.,](\d{1,2}))?$/.exec(amount.trim());
    if (!match) return null;
    const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
    return cents > 0 ? cents : null;
}

/** Monta um BR Code estático com o build() do @capibr/pix-copia-e-cola. */
export function buildPixCode(input: PixCodeInput): PixCodeOutcome {
    const amount = input.amount.trim();
    const amountInCents = amount === '' ? undefined : reaisToCents(amount);
    if (amountInCents === null) {
        return {
            ok: false,
            error: 'O valor é um número positivo com até duas casas decimais, como 10,50, sem R$ e sem ponto de milhar.',
        };
    }
    try {
        return {
            ok: true,
            code: pixCopiaECola.build({
                key: input.key.trim(),
                merchantName: input.merchantName.trim(),
                merchantCity: input.merchantCity.trim(),
                ...(amountInCents === undefined ? {} : { amountInCents }),
                ...(input.txid.trim() === '' ? {} : { txid: input.txid.trim() }),
                ...(input.additionalInfo.trim() === ''
                    ? {}
                    : { additionalInfo: input.additionalInfo.trim() }),
            }),
        };
    } catch {
        return {
            ok: false,
            error: 'Algum campo não cabe no BR Code: a chave precisa ser uma chave Pix válida (CPF ou CNPJ só com dígitos, e-mail, telefone com +55 ou chave aleatória), o nome tem até 25 caracteres, a cidade até 15 e o txid até 25 letras e dígitos.',
        };
    }
}
