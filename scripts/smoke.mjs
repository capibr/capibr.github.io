// Teste rápido das ferramentas do navegador: empacota a lógica de /ferramentas com as bibliotecas
// copiadas em vendor (os mesmos aliases da configuração do VitePress) e a roda no Node contra
// valores conhecidos, tirados dos arquivos do spec do capibr/br (spec/cpf.json, cnpj.json, pix.json
// e ie.json), e contra todos os casos dos arquivos do spec dos outros pacotes (documentos,
// holidays, business-days, number-to-words, ddd, bank-account e fake-data), sincronizados em
// vendor/capibr/spec. Também confere que cada pacote do catálogo tem a sua página, com as abas
// das linguagens em que ele existe. Rode com `npm test`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tools = join(root, 'site', '.vitepress', 'theme', 'tools');
const out = await mkdtemp(join(tmpdir(), 'capibr-smoke-'));
const outfile = join(out, 'tools.mjs');

await build({
    stdin: {
        contents: [
            `export * from ${JSON.stringify(join(tools, 'cpf.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'cnpj.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'pix.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ie.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'reasons.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'detect.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'docs.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'calendar.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'number-to-words.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ddd.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ufs.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'bank-account.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'fake-data.ts'))};`,
            `export * as banksTool from ${JSON.stringify(join(tools, 'banks.ts'))};`,
            `export * as ibgeTool from ${JSON.stringify(join(tools, 'ibge.ts'))};`,
            `export * as ncmTool from ${JSON.stringify(join(tools, 'ncm.ts'))};`,
            `export * as cfopTool from ${JSON.stringify(join(tools, 'cfop.ts'))};`,
            `export * from ${JSON.stringify(join(root, 'site', '.vitepress', 'theme', 'data', 'quality.ts'))};`,
            `export * from ${JSON.stringify(join(root, 'site', '.vitepress', 'theme', 'data', 'catalog.ts'))};`,
            `export * from ${JSON.stringify(join(root, 'site', '.vitepress', 'moved.ts'))};`,
            `export { StateEnum } from '@capibr/ie';`,
            `export { ReasonCode } from '@capibr/core';`,
        ].join('\n'),
        resolveDir: root,
        loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'error',
    alias: {
        '@capibr/core': join(root, 'vendor', 'capibr', 'core', 'src', 'index.ts'),
        '@capibr/cpf': join(root, 'vendor', 'capibr', 'cpf', 'src', 'index.ts'),
        '@capibr/cnpj': join(root, 'vendor', 'capibr', 'cnpj', 'src', 'index.ts'),
        '@capibr/pix': join(root, 'vendor', 'capibr', 'pix', 'src', 'index.ts'),
        '@capibr/ie': join(root, 'vendor', 'capibr', 'ie', 'src', 'index.ts'),
        ...Object.fromEntries(
            [
                'cnh',
                'renavam',
                'license-plate',
                'pis',
                'cns',
                'titulo-eleitor',
                'certidao',
                'payment-card',
                'cep',
                'boleto',
                'pix-copia-e-cola',
                'chave-nfe',
                'holidays',
                'business-days',
                'number-to-words',
                'ddd',
                'phone',
                'rg',
                'bank-account',
                'fake-data',
                'banks',
                'ibge',
                'ncm',
                'cfop',
            ].map((name) => [
                `@capibr/${name}`,
                join(root, 'vendor', 'capibr', name, 'src', 'index.ts'),
            ]),
        ),
    },
});

const {
    inspectCpf,
    libraries,
    allLanguages,
    generateCpfs,
    inspectCnpj,
    generateCnpjs,
    inspectPix,
    generatePixKey,
    PIX_KEY_TYPES,
    inspectIe,
    generateIes,
    IE_STATES,
    describeRule,
    StateEnum,
    reasonText,
    explainReason,
    ReasonCode,
    detectKind,
    inspectDocument,
    specCases,
    totalSpecCases,
    DOC_TOOLS,
    DOC_GROUPS,
    CARD_BRANDS,
    PLATE_LAYOUTS,
    TITULO_STATES,
    inspectDoc,
    generateDocs,
    defaultOptions,
    BOLETO_TYPES,
    NFE_MODELS,
    PIX_CODE_KEY_TYPES,
    PHONE_TYPES,
    RG_KINDS,
    BANK_NAMES,
    brl,
    reaisToCents,
    buildPixCode,
    holidays,
    isHoliday,
    nextHoliday,
    easter,
    listHolidays,
    checkDate,
    isBusinessDay,
    addBusinessDays,
    businessDaysBetween,
    nextBusinessDay,
    addDays,
    countDays,
    weekdayOf,
    cardinal,
    currency,
    ordinal,
    spell,
    SPELL_MODES,
    lookupDdd,
    byUf,
    dddGroups,
    UF_OPTIONS,
    describeUf,
    BANKS,
    bankInfo,
    supportedBanks,
    inspectAccount,
    generateAccounts,
    accountLine,
    explainAccountReason,
    person,
    company,
    vehicle,
    paymentCard,
    withSeed,
    RECORD_KINDS,
    defaultForm,
    optionsOf,
    generateRecord,
    recordFields,
    FIELD_LABELS,
    literal,
    movedLibraries,
    banksTool,
    ibgeTool,
    ncmTool,
    cfopTool,
} = await import(pathToFileURL(outfile).href);

const specDir = join(root, 'vendor', 'capibr', 'spec');
async function readSpec(name) {
    return JSON.parse(await readFile(join(specDir, `${name}.json`), 'utf8'));
}

let checks = 0;
function check(name, fn) {
    fn();
    checks++;
    console.log(`ok ${checks} - ${name}`);
}

check('529.982.247-25 é válido, região ES-RJ', () => {
    const r = inspectCpf('529.982.247-25');
    assert.equal(r.valid, true);
    assert.equal(r.reason, null);
    assert.equal(r.normalized, '52998224725');
    assert.equal(r.formatted, '529.982.247-25');
    assert.equal(r.region, 'ES-RJ');
    assert.deepEqual(r.regionStates, ['ES', 'RJ']);
    assert.deepEqual(r.meta, { uf: 'ES-RJ' });
});

check('52998224725 é formatado', () => {
    assert.equal(inspectCpf('52998224725').formatted, '529.982.247-25');
});

check('111.111.111-11 é known_invalid', () => {
    const r = inspectCpf('111.111.111-11');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'known_invalid');
    assert.ok(r.reasonText);
    assert.equal(r.meta, null);
});

check('529.982.247-24 é bad_check_digit', () => {
    assert.equal(inspectCpf('529.982.247-24').reason, 'bad_check_digit');
});

check('5299822472 é wrong_length', () => {
    assert.equal(inspectCpf('5299822472').reason, 'wrong_length');
});

check('todo código de motivo tem explicação em português para todo documento', () => {
    for (const code of Object.values(ReasonCode)) {
        assert.ok(reasonText[code], `falta o texto de ${code}`);
        for (const doc of ['cpf', 'cnpj', 'pix', 'ie']) {
            assert.ok(explainReason(doc, code), `falta o texto de ${doc} ${code}`);
        }
    }
    assert.equal(explainReason('cpf', null), null);
    assert.match(explainReason('cpf', 'wrong_length'), /11/);
    assert.match(explainReason('cnpj', 'wrong_length'), /14/);
});

check('os CPFs gerados são válidos, com ou sem máscara, e entre 1 e 100', () => {
    const plain = generateCpfs(20, false);
    assert.equal(plain.length, 20);
    for (const cpf of plain) {
        assert.match(cpf, /^\d{11}$/);
        assert.equal(inspectCpf(cpf).valid, true);
    }
    for (const cpf of generateCpfs(20, true)) {
        assert.match(cpf, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
        assert.equal(inspectCpf(cpf).valid, true);
    }
    assert.equal(generateCpfs(0, false).length, 1);
    assert.equal(generateCpfs(500, false).length, 100);
});

// CNPJ (spec/cnpj.json)

check('CNPJ: numérico e alfanumérico válidos, com matriz e formato no meta', () => {
    const cases = [
        ['84.773.274/0001-03', '84773274000103', '84.773.274/0001-03', true, false],
        ['  84 773.274//0001-03 \n\t', '84773274000103', '84.773.274/0001-03', true, false],
        ['10000765432131', '10000765432131', '10.000.765/4321-31', false, false],
        ['12.ABC.345/01DE-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['12.abc.345/01de-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['A0000000000032', 'A0000000000032', 'A0.000.000/0000-32', false, true],
        ['ZZZZZZZZZZZZ62', 'ZZZZZZZZZZZZ62', 'ZZ.ZZZ.ZZZ/ZZZZ-62', false, true],
    ];
    for (const [input, normalized, formatted, isHeadOffice, isAlphanumeric] of cases) {
        const r = inspectCnpj(input);
        assert.equal(r.valid, true, input);
        assert.equal(r.reason, null, input);
        assert.equal(r.normalized, normalized, input);
        assert.equal(r.formatted, formatted, input);
        assert.equal(r.isHeadOffice, isHeadOffice, input);
        assert.equal(r.isAlphanumeric, isAlphanumeric, input);
        assert.deepEqual(r.meta, { isHeadOffice, isAlphanumeric }, input);
    }
});

check('CNPJ: os inválidos dão o motivo do spec', () => {
    const cases = [
        ['00000000000000', 'known_invalid'],
        ['11.111.111/1111-11', 'known_invalid'],
        ['84.773.274/0001-04', 'bad_check_digit'],
        ['12.ABC.345/01DE-53', 'bad_check_digit'],
        ['A0000000000033', 'bad_check_digit'],
        ['A00000000000AA', 'invalid_format'],
        ['A@000000000032', 'invalid_format'],
        ['847732740001é', 'invalid_format'],
        ['847732740001', 'wrong_length'],
        ['A@0000000000032', 'wrong_length'],
        ['', 'wrong_length'],
    ];
    for (const [input, reason] of cases) {
        const r = inspectCnpj(input);
        assert.equal(r.valid, false, input);
        assert.equal(r.reason, reason, input);
        assert.ok(r.reasonText, input);
        assert.equal(r.meta, null, input);
        assert.equal(r.isHeadOffice, null, input);
    }
});

check('CNPJ: os gerados são válidos, numéricos ou alfanuméricos, com ou sem máscara', () => {
    for (const cnpj of generateCnpjs(20, false, false)) {
        assert.match(cnpj, /^\d{14}$/);
        assert.equal(inspectCnpj(cnpj).isAlphanumeric, false);
    }
    for (const cnpj of generateCnpjs(20, true, false)) {
        assert.match(cnpj, /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
        assert.equal(inspectCnpj(cnpj).valid, true);
    }
    for (const cnpj of generateCnpjs(20, false, true)) {
        assert.match(cnpj, /^[0-9A-Z]{12}\d{2}$/);
        assert.match(cnpj, /[A-Z]/);
        assert.equal(inspectCnpj(cnpj).isAlphanumeric, true);
    }
    for (const cnpj of generateCnpjs(20, true, true)) {
        assert.match(cnpj, /^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2}$/);
        assert.equal(inspectCnpj(cnpj).valid, true);
    }
    assert.equal(generateCnpjs(0, true, true).length, 1);
    assert.equal(generateCnpjs(500, false, false).length, 100);
});

// Pix (spec/pix.json)

check('Pix: chaves válidas dos cinco tipos, com o tipo no meta', () => {
    const cases = [
        ['52998224725', '52998224725', 'cpf'],
        [' 52998224725 ', '52998224725', 'cpf'],
        ['84773274000103', '84773274000103', 'cnpj'],
        ['pix@bcb.gov.br', 'pix@bcb.gov.br', 'email'],
        ['  pix@bcb.gov.br  ', 'pix@bcb.gov.br', 'email'],
        ['joão@exemplo.com.br', 'joão@exemplo.com.br', 'email'],
        ['+5511987654321', '+5511987654321', 'phone'],
        ['+12025550123', '+12025550123', 'phone'],
        ['550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'evp'],
        ['F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6', 'F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6', 'evp'],
    ];
    for (const [input, normalized, keyType] of cases) {
        const r = inspectPix(input);
        assert.equal(r.valid, true, input);
        assert.equal(r.normalized, normalized, input);
        assert.equal(r.keyType, keyType, input);
        assert.ok(r.keyTypeLabel, input);
        assert.deepEqual(r.meta, { keyType }, input);
    }
});

check('Pix: as chaves inválidas dão o motivo do spec', () => {
    const cases = [
        ['52998224724', 'bad_check_digit'],
        ['11111111111', 'bad_check_digit'],
        ['84773274000104', 'bad_check_digit'],
        ['00000000000000', 'bad_check_digit'],
        ['529.982.247-25', 'invalid_format'],
        ['84.773.274/0001-03', 'invalid_format'],
        ['12ABC34501DE35', 'invalid_format'],
        ['pix@bcb', 'invalid_format'],
        ['a@b@c.d', 'invalid_format'],
        ['+55 11 98765-4321', 'invalid_format'],
        ['5511987654321', 'invalid_format'],
        ['550e8400e29b41d4a716446655440000', 'invalid_format'],
        ['', 'invalid_format'],
    ];
    for (const [input, reason] of cases) {
        const r = inspectPix(input);
        assert.equal(r.valid, false, input);
        assert.equal(r.reason, reason, input);
        assert.ok(r.reasonText, input);
        assert.equal(r.keyType, null, input);
        assert.equal(r.meta, null, input);
    }
});

check('Pix: uma chave gerada de cada tipo é válida e detectada como desse tipo', () => {
    assert.deepEqual(
        PIX_KEY_TYPES.map((k) => k.type),
        ['phone', 'email', 'evp', 'cpf', 'cnpj'],
    );
    for (const { type } of PIX_KEY_TYPES) {
        for (let i = 0; i < 10; i++) {
            const key = generatePixKey(type);
            const r = inspectPix(key);
            assert.equal(r.valid, true, key);
            assert.equal(r.keyType, type, key);
        }
    }
});

// IE (spec/ie.json)

check('IE: os 27 estados batem com a biblioteca, cada um com um exemplo válido', () => {
    assert.equal(IE_STATES.length, 27);
    assert.deepEqual(IE_STATES.map((s) => [s.uf, s.code]).sort(), Object.entries(StateEnum).sort());
    for (const state of IE_STATES) {
        const r = inspectIe(state.example, state.uf);
        assert.equal(r.valid, true, `${state.uf} ${state.example}`);
        assert.equal(r.uf, state.uf);
        assert.deepEqual(r.meta, { uf: state.uf });
        assert.equal(inspectIe(state.example, state.code).valid, true);
    }
});

check('IE: casos válidos e inválidos do spec, com BA, RS e PE de 14 dígitos', () => {
    const cases = [
        ['343.173.196.450', 'SP', true],
        ['343.173.196.450', ' Sp ', true],
        ['343173196450', '35', true],
        ['P-01100424.3/002', 'sp', true],
        ['062.307.904/0081', 31, true],
        ['0013000001-9', 'MT', true],
        ['123456-63', 'BA', true],
        ['612345-57', 'BA', true],
        ['1000003-06', 'BA', true],
        ['224/3658792', 'RS', true],
        ['18.1.001.0000004-9', 'PE', true],
        ['0321418-40', 'PE', true],
        ['343.173.196.451', 'SP', false],
        ['34317319645', 'SP', false],
        ['000000000000', 'SP', false],
        ['153189458', 'BA', false],
        ['2556206567', 'RS', false],
        ['16622857667318', 'PE', false],
        ['49602225161', 'MT', false],
    ];
    for (const [input, state, valid] of cases) {
        const r = inspectIe(input, state);
        assert.equal(r.valid, valid, `${state} ${input}`);
        assert.equal(r.reason, valid ? null : 'bad_check_digit', `${state} ${input}`);
    }
    assert.equal(inspectIe('P-01100424.3/002', 'SP').normalized, '011004243002');
    assert.equal(inspectIe('062.307.904/0081', 'MG').formatted, '0623079040081');
});

check('IE: um estado que não é UF dá unknown_uf, não exceção', () => {
    for (const state of ['XX', '', 'S P', '99', 'sao paulo', 'constructor', '__proto__', 0, 99]) {
        const r = inspectIe('343173196450', state);
        assert.equal(r.valid, false, String(state));
        assert.equal(r.reason, 'unknown_uf', String(state));
        assert.ok(r.reasonText);
        assert.equal(r.meta, null);
    }
});

check('IE: as geradas são válidas e seguem o tamanho e o prefixo do estado', () => {
    for (const state of IE_STATES) {
        for (const ie of generateIes(10, state.uf)) {
            assert.match(ie, /^\d+$/, `${state.uf} ${ie}`);
            assert.ok(state.lengths.includes(ie.length), `${state.uf} ${ie} length`);
            assert.ok(ie.startsWith(state.prefix), `${state.uf} ${ie} prefix`);
            assert.equal(inspectIe(ie, state.uf).valid, true, `${state.uf} ${ie}`);
        }
        assert.ok(describeRule(state).includes('dígitos'));
    }
    assert.equal(generateIes(0, 'SP').length, 1);
    assert.equal(generateIes(500, 'SP').length, 100);
});

// Demonstração da home (tools/detect.ts) e números de qualidade (data/quality.ts)

check('demonstração da home: lê 11 dígitos como CPF e letras ou 14 caracteres como CNPJ', () => {
    assert.equal(detectKind('529.982.247-25'), 'cpf');
    assert.equal(detectKind('5299822472'), 'cpf');
    assert.equal(detectKind('84.773.274/0001-03'), 'cnpj');
    assert.equal(detectKind('12.abc.345/01de-35'), 'cnpj');
    assert.equal(detectKind(''), 'cpf');
});

check('demonstração da home: vereditos, motivos e fatos', () => {
    const cpf = inspectDocument('529.982.247-25');
    assert.equal(cpf.valid, true);
    assert.equal(cpf.empty, false);
    assert.equal(cpf.formatted, '529.982.247-25');
    assert.deepEqual(cpf.facts, [{ label: 'Região fiscal', value: 'ES, RJ' }]);

    const bad = inspectDocument('529.982.247-24');
    assert.equal(bad.valid, false);
    assert.equal(bad.reason, 'bad_check_digit');
    assert.ok(bad.reasonText);
    assert.deepEqual(bad.facts, []);

    const cnpj = inspectDocument('12.ABC.345/01DE-35');
    assert.equal(cnpj.kind, 'cnpj');
    assert.equal(cnpj.valid, true);
    assert.deepEqual(cnpj.facts, [
        { label: 'Estabelecimento', value: 'Filial' },
        { label: 'Formato', value: 'Alfanumérico' },
    ]);

    assert.equal(inspectDocument(' .-/ ').empty, true);
});

// Os outros documentos (tools/docs.ts), contra todos os casos dos seus arquivos do spec

// Os cartões do commit 12b110d do capibr/br, cujos valores válidos sempre trazem fatos.
const NEW_DOC_IDS = ['boleto', 'pix-copia-e-cola', 'chave-nfe', 'phone', 'rg'];
const DOC_IDS = [
    'cnh',
    'renavam',
    'license-plate',
    'titulo-eleitor',
    'certidao',
    'pis',
    'cns',
    'payment-card',
    'cep',
    ...NEW_DOC_IDS,
];

check('docs: catorze cartões, cada um em exatamente um grupo da página das ferramentas', () => {
    assert.equal(DOC_IDS.length, 14);
    assert.deepEqual(Object.keys(DOC_TOOLS).sort(), [...DOC_IDS].sort());
    const grouped = DOC_GROUPS.flatMap((g) => g.ids);
    assert.deepEqual([...grouped].sort(), [...DOC_IDS].sort());
    assert.deepEqual(
        DOC_GROUPS.map((g) => g.title),
        [
            'Documentos pessoais',
            'Veículos',
            'Saúde e trabalho',
            'Pagamentos',
            'Fiscal',
            'Endereço e telefone',
        ],
    );
    for (const id of DOC_IDS) assert.equal(DOC_TOOLS[id].id, id);
    for (const id of DOC_IDS) {
        const labels = DOC_TOOLS[id].exampleLabels;
        if (labels) assert.equal(labels.length, DOC_TOOLS[id].examples.length, id);
    }
});

/** O que o cartão passa ao pacote num caso do spec (só os casos do RG têm opções). */
function checkOf(c) {
    return { uf: c.uf ?? '', cin: c.cin ?? false };
}

/** O valor do fato com este rótulo. */
function fact(r, label) {
    return r.facts.find((f) => f.label === label)?.value;
}

for (const id of DOC_IDS) {
    const spec = await readSpec(id);

    // O cartão não tem UF vazia (nenhuma UF é null), então o caso do RG com uf '' fica de fora.
    const cases = spec.cases.filter((c) => c.uf !== '');

    check(`${id}: todos os casos do spec/${id}.json (${cases.length})`, () => {
        assert.equal(spec.document, id);
        for (const c of cases) {
            const label = `${id} ${JSON.stringify(c.input)} ${JSON.stringify(checkOf(c))}`;
            const r = inspectDoc(id, c.input, checkOf(c));
            assert.equal(r.valid, c.valid, label);
            assert.equal(r.reason, c.valid ? null : c.reason, label);
            assert.equal(r.normalized, c.normalized, label);
            assert.equal(r.formatted, c.formatted, label);
            if ('meta' in c || !NEW_DOC_IDS.includes(id)) {
                assert.deepEqual(r.meta, c.valid ? c.meta : null, label);
            }
            if (c.valid) {
                assert.equal(r.reasonText, null, label);
                if (NEW_DOC_IDS.includes(id)) assert.ok(r.facts.length > 0, label);
            } else {
                assert.ok(r.reasonText, label);
                assert.deepEqual(r.facts, [], label);
            }
            if (!c.valid) continue;
            // Os fatos do cartão vêm de parse() e info(), como o spec os traz.
            switch (id) {
                case 'boleto':
                    assert.equal(fact(r, 'código de barras'), c.details.barcode, label);
                    assert.equal(
                        fact(r, 'valor'),
                        c.details.amountInCents === null
                            ? 'não informado'
                            : brl(c.details.amountInCents),
                        label,
                    );
                    break;
                case 'chave-nfe':
                    assert.equal(fact(r, 'número'), c.details.number, label);
                    assert.equal(fact(r, 'código numérico'), c.details.numericCode, label);
                    assert.match(fact(r, 'documento'), new RegExp(c.details.model), label);
                    break;
                case 'pix-copia-e-cola':
                    assert.equal(fact(r, 'recebedor'), c.details.merchantName, label);
                    assert.equal(fact(r, 'CRC'), c.details.crc, label);
                    assert.equal(fact(r, 'URL'), c.details.url ?? undefined, label);
                    break;
                case 'phone':
                    assert.equal(
                        fact(r, 'tipo'),
                        PHONE_TYPES.find((t) => t.value === c.info.type).label,
                        label,
                    );
                    assert.equal(fact(r, 'DDD'), c.info.ddd ?? undefined, label);
                    if (c.info.ddd) assert.equal(fact(r, 'E.164'), c.e164, label);
                    break;
                case 'rg':
                    assert.match(fact(r, 'documento'), c.info.type === 'cin' ? /CIN/ : /^RG$/);
                    assert.equal(fact(r, 'estado emissor'), describeUf(c.info.uf) || undefined);
                    break;
            }
        }
    });

    check(`${id}: os exemplos do cartão vêm do spec`, () => {
        const inputs = new Set(spec.cases.map((c) => c.input));
        const tool = DOC_TOOLS[id];
        for (const example of tool.examples) assert.ok(inputs.has(example), example);
        const verdicts = tool.examples.map((e) => inspectDoc(id, e).valid);
        assert.equal(verdicts[0], true, 'o primeiro exemplo é válido');
        assert.ok(verdicts.includes(false), 'pelo menos um exemplo é inválido');
    });

    check(`${id}: os valores gerados são válidos com todas as opções, entre 1 e 100`, () => {
        const tool = DOC_TOOLS[id];
        const choices = tool.choice ? tool.choice.options.map((o) => o.value) : [''];
        for (const choice of choices) {
            for (const formatted of [false, true]) {
                for (const value of generateDocs(id, 20, { formatted, choice })) {
                    const r = inspectDoc(id, value, { uf: '', cin: choice === 'cin' });
                    assert.equal(r.valid, true, `${id} ${value}`);
                    if (formatted && tool.maskLabel) assert.equal(value, r.formatted, value);
                    if (!formatted) assert.equal(value, r.normalized, value);
                }
            }
        }
        assert.equal(generateDocs(id, 0, defaultOptions(id)).length, 1);
        assert.equal(generateDocs(id, 500, defaultOptions(id)).length, 100);
    });
}

check('docs: fatos dos cartões', () => {
    assert.deepEqual(inspectDoc('license-plate', 'bra-1a23').facts, [
        { label: 'padrão', value: 'Mercosul' },
    ]);
    assert.deepEqual(inspectDoc('license-plate', 'abc-1234').facts, [
        { label: 'padrão', value: 'Antigo (cinza)' },
    ]);
    assert.deepEqual(inspectDoc('cns', '100 0000 0006 0018').facts, [
        { label: 'tipo', value: 'Definitivo' },
    ]);
    assert.deepEqual(inspectDoc('cns', '700 0000 0000 0005').facts, [
        { label: 'tipo', value: 'Provisório' },
    ]);
    assert.deepEqual(inspectDoc('payment-card', '6362970000457013').facts, [
        { label: 'bandeira', value: 'Elo' },
    ]);
    assert.deepEqual(inspectDoc('payment-card', '6011111111111117').facts, [
        { label: 'bandeira', value: 'Não identificada' },
    ]);
    assert.deepEqual(inspectDoc('certidao', '001883 01 55 1987 1 00018 050 0000566 65').facts, [
        { label: 'certidão', value: 'Nascimento' },
        { label: 'ano do registro', value: '1987' },
    ]);
    assert.deepEqual(inspectDoc('certidao', '00188301551987600018050000056698').facts[0], {
        label: 'certidão',
        value: 'Tipo de livro não identificado',
    });
    assert.deepEqual(inspectDoc('titulo-eleitor', '1234 5678 1295').facts, [
        { label: 'estado de emissão', value: '12 (PB)' },
    ]);
    assert.deepEqual(inspectDoc('titulo-eleitor', '999999992801').facts, [
        { label: 'estado de emissão', value: '28 (exterior)' },
    ]);
    assert.deepEqual(inspectDoc('cep', '78000-000').facts, []);
    assert.equal(TITULO_STATES.length, 28);
    assert.equal(new Set(TITULO_STATES).size, 28);
});

check('docs: os geradores seguem a escolha (padrão da placa, bandeira do cartão)', () => {
    for (const plate of generateDocs('license-plate', 20, { formatted: true, choice: 'old' })) {
        assert.match(plate, /^[A-Z]{3}-\d{4}$/);
        assert.equal(inspectDoc('license-plate', plate).meta.pattern, 'old');
    }
    for (const plate of generateDocs('license-plate', 20, {
        formatted: true,
        choice: 'mercosul',
    })) {
        assert.match(plate, /^[A-Z]{3}\d[A-Z]\d{2}$/);
    }
    assert.deepEqual(
        PLATE_LAYOUTS.map((o) => o.value),
        ['mercosul', 'old'],
    );
    assert.deepEqual(
        CARD_BRANDS.map((b) => b.value),
        ['visa', 'mastercard', 'amex', 'elo', 'hipercard'],
    );
    for (const { value: brand } of CARD_BRANDS) {
        for (const card of generateDocs('payment-card', 20, { formatted: false, choice: brand })) {
            assert.equal(inspectDoc('payment-card', card).meta.brand, brand, card);
        }
    }
    for (const cns of generateDocs('cns', 20, { formatted: false, choice: '' })) {
        assert.equal(inspectDoc('cns', cns).meta.type, 'provisional', cns);
    }
    assert.match(DOC_TOOLS['payment-card'].generateNote, /testes/);
    assert.equal(DOC_TOOLS['payment-card'].generateWarning, true);
});

check('docs: todo código de motivo tem explicação em português para os documentos novos', () => {
    for (const code of Object.values(ReasonCode)) {
        for (const doc of DOC_IDS) assert.ok(explainReason(doc, code), `${doc} ${code}`);
    }
    assert.match(explainReason('cep', 'wrong_length'), /8/);
    assert.match(explainReason('titulo-eleitor', 'unknown_uf'), /01 a 28/);
});

// Os cartões novos: fatos, escolhas e o montador do Pix copia e cola

check('docs: fatos dos cartões novos', () => {
    assert.deepEqual(
        inspectDoc('boleto', '03399.02827 03356.661243 57800.201014 8 20460000027371').facts,
        [
            { label: 'tipo', value: 'Bancário (cobrança)' },
            { label: 'banco', value: '033 (Santander)' },
            { label: 'vencimento', value: '04/01/2028 (fator 2046)' },
            { label: 'valor', value: 'R$ 273,71' },
            { label: 'código de barras', value: '03398204600000273719028203356661245780020101' },
            {
                label: 'linha digitável',
                value: '03399.02827 03356.661243 57800.201014 8 20460000027371',
            },
        ],
    );
    const collectionSlip = inspectDoc(
        'boleto',
        '83690000000-8 42500010987-5 65432109876-0 54321098765-6',
    );
    assert.equal(fact(collectionSlip, 'segmento'), '3 (Energia Elétrica e Gás)');
    assert.equal(fact(collectionSlip, 'valor'), 'R$ 42,50');
    assert.equal(
        fact(
            inspectDoc('boleto', '10490.00001 00000.000000 00000.000018 4 00000000000000'),
            'vencimento',
        ),
        'sem data (fator 0000)',
    );

    const accessKey = inspectDoc('chave-nfe', '35260712ABC34501DE35550010000000011123456784');
    assert.equal(fact(accessKey, 'documento'), 'NF-e (modelo 55)');
    assert.equal(fact(accessKey, 'UF'), 'SP (São Paulo), código 35');
    assert.equal(fact(accessKey, 'emissão'), '07/2026');
    assert.equal(fact(accessKey, 'emitente'), 'CNPJ 12.ABC.345/01DE-35');
    assert.equal(
        fact(inspectDoc('chave-nfe', '51251200052998224725558900000000011000000010'), 'emitente'),
        'CPF 529.982.247-25',
    );

    const pix = inspectDoc('pix-copia-e-cola', DOC_TOOLS['pix-copia-e-cola'].examples[0]);
    assert.equal(fact(pix, 'chave'), '84773274000103 (CNPJ)');
    assert.equal(fact(pix, 'valor'), 'R$ 1.234,56');
    assert.equal(fact(pix, 'txid'), 'PEDIDO123');
    const dynamic = inspectDoc('pix-copia-e-cola', DOC_TOOLS['pix-copia-e-cola'].examples[1]);
    assert.equal(fact(dynamic, 'tipo'), 'Dinâmico (com a URL)');
    assert.equal(fact(dynamic, 'valor'), 'livre: quem paga digita o valor');
    assert.equal(fact(dynamic, 'txid'), 'sem identificador (***)');

    assert.deepEqual(inspectDoc('phone', '(61) 3333-4444').facts, [
        { label: 'tipo', value: 'Fixo' },
        { label: 'DDD', value: '61' },
        { label: 'estado', value: 'DF (Distrito Federal)' },
        { label: 'E.164', value: '+556133334444' },
    ]);
    assert.deepEqual(inspectDoc('phone', '190').facts, [{ label: 'tipo', value: 'Emergência' }]);

    assert.equal(inspectDoc('rg', '12.345.678-9', { uf: 'XX', cin: false }).reason, 'unknown_uf');
    assert.equal(
        inspectDoc('rg', '529.982.247-24', { uf: '', cin: true }).reason,
        'bad_check_digit',
    );
    assert.equal(
        fact(inspectDoc('rg', '52998224725', { uf: 'BA', cin: true }), 'estado emissor'),
        'BA (Bahia)',
    );
    assert.equal(brl(123456789), 'R$ 1.234.567,89');
    assert.equal(brl(5), 'R$ 0,05');
    assert.equal(BANK_NAMES['001'], 'Banco do Brasil');
});

check('docs: os geradores dos cartões novos seguem a escolha', () => {
    for (const { value } of BOLETO_TYPES) {
        for (const code of generateDocs('boleto', 10, { formatted: false, choice: value })) {
            assert.equal(inspectDoc('boleto', code).meta.type, value, code);
        }
    }
    for (const { value } of NFE_MODELS) {
        for (const key of generateDocs('chave-nfe', 10, { formatted: false, choice: value })) {
            const r = inspectDoc('chave-nfe', key);
            assert.equal(key.slice(20, 22), value.slice(0, 2), key);
            assert.equal(r.meta.isAlphanumeric, value === '55a', key);
        }
    }
    assert.equal(new Set(NFE_MODELS.map((m) => m.value)).size, NFE_MODELS.length);
    for (const { value } of PIX_CODE_KEY_TYPES) {
        for (const code of generateDocs('pix-copia-e-cola', 10, {
            formatted: false,
            choice: value,
        })) {
            assert.equal(inspectDoc('pix-copia-e-cola', code).meta.keyType, value, code);
        }
    }
    for (const { value } of PHONE_TYPES) {
        for (const phone of generateDocs('phone', 10, { formatted: true, choice: value })) {
            assert.equal(inspectDoc('phone', phone).meta.type, value, phone);
        }
    }
    assert.deepEqual(
        RG_KINDS.map((k) => k.value),
        ['rg', 'cin'],
    );
    for (const value of generateDocs('rg', 10, { formatted: true, choice: 'rg' })) {
        assert.match(value, /^\d{9}$/);
    }
    for (const value of generateDocs('rg', 10, { formatted: true, choice: 'cin' })) {
        assert.match(value, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
        assert.equal(inspectDoc('rg', value, { uf: '', cin: true }).meta.type, 'cin');
    }
});

{
    const spec = await readSpec('pix-copia-e-cola');
    // O montador recebe o valor em reais, o txid e a mensagem; os casos com outras opções (CEP,
    // MCC, unique) ficam para os testes do próprio pacote.
    const supported = new Set([
        'key',
        'merchantName',
        'merchantCity',
        'amountInCents',
        'txid',
        'additionalInfo',
    ]);
    const cases = spec.buildCases.filter((c) =>
        Object.keys(c.options).every((k) => supported.has(k)),
    );
    check(`pix copia e cola: o montador contra os buildCases do spec (${cases.length})`, () => {
        assert.ok(cases.length >= 10);
        for (const c of cases) {
            const o = c.options;
            const cents = o.amountInCents;
            const amount =
                cents === undefined
                    ? ''
                    : `${cents < 0 ? '-' : ''}${Math.trunc(Math.abs(cents) / 100)},${String(Math.abs(cents) % 100).padStart(2, '0')}`;
            const r = buildPixCode({
                key: o.key,
                merchantName: o.merchantName,
                merchantCity: o.merchantCity,
                amount,
                txid: o.txid ?? '',
                additionalInfo: o.additionalInfo ?? '',
            });
            const label = JSON.stringify(o);
            if (c.error) {
                assert.equal(r.ok, false, label);
                assert.ok(r.error, label);
            } else {
                assert.equal(r.ok, true, label);
                assert.equal(r.code, c.output, label);
            }
        }
        assert.equal(reaisToCents('10,50'), 1050);
        assert.equal(reaisToCents('10.5'), 1050);
        assert.equal(reaisToCents('0,00'), null);
        assert.equal(reaisToCents('1.234,56'), null);
        assert.equal(reaisToCents('R$ 10'), null);
    });
}

// Feriados (spec/holidays.json)

/** Os campos de um feriado que o spec fixa. */
function pinned(h) {
    return { date: h.date, name: h.name, type: h.type, uf: h.uf };
}

{
    const spec = await readSpec('holidays');
    check(`holidays: todos os casos do spec/holidays.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'holidays');
        for (const c of spec.cases) {
            const a = c.args;
            const label = `${c.function} ${JSON.stringify(a)}`;
            const options = { uf: a.uf, optional: a.optional };
            const run = {
                holidays: () => holidays(a.year, { uf: a.uf }).map(pinned),
                isHoliday: () => isHoliday(a.date, options),
                nextHoliday: () => pinned(nextHoliday(a.date, options)),
                easter: () => easter(a.year),
            }[c.function];
            assert.ok(run, label);
            if (c.error) {
                assert.throws(run, label);
            } else {
                assert.deepEqual(run(), c.expected, label);
            }
            // A ferramenta: a lista do ano e a consulta de uma data. A ferramenta não tem UF vazia
            // (nenhuma UF é null), então o caso com uf '' fica de fora.
            if (c.function === 'holidays' && a.uf !== '') {
                const list = listHolidays(a.year, a.uf ?? '', true);
                if (c.error) {
                    assert.equal(list.ok, false, label);
                } else {
                    assert.deepEqual(list.value.rows.map(pinned), c.expected, label);
                    assert.equal(list.value.easter, easter(a.year), label);
                }
            }
            if (c.function === 'isHoliday' && a.uf !== '') {
                const day = checkDate(a.date, a.uf ?? '', a.optional ?? false);
                if (c.error) assert.equal(day.ok, false, label);
                else assert.equal(day.value.holiday, c.expected, label);
            }
        }
    });
}

check('holidays: a ferramenta lista, filtra e consulta', () => {
    const all = listHolidays(2026, 'SP', true).value.rows;
    const closed = listHolidays(2026, 'SP', false).value.rows;
    assert.ok(all.some((r) => r.type === 'optional'));
    assert.ok(!closed.some((r) => r.type === 'optional'));
    assert.deepEqual(
        closed.find((r) => r.date === '2026-07-09'),
        {
            date: '2026-07-09',
            day: '09/07',
            weekday: 'quinta-feira',
            name: 'Revolução Constitucionalista de 1932 (Data Magna do Estado)',
            type: 'state',
            typeLabel: 'Feriado estadual',
            uf: 'SP',
            law: closed.find((r) => r.date === '2026-07-09').law,
        },
    );
    assert.equal(listHolidays(1949, '', true).ok, false);
    assert.equal(listHolidays('abc', '', true).ok, false);
    const carnival = checkDate('2026-02-17', '', false).value;
    assert.equal(carnival.holiday, false);
    assert.equal(carnival.match.name, 'Carnaval (terça-feira)');
    assert.equal(carnival.business, true);
    assert.equal(checkDate('2026-04-21', '', false).value.next.name, 'Dia Mundial do Trabalho');
    assert.equal(checkDate('', '', false).ok, false);
    assert.equal(weekdayOf('2026-12-25'), 'sexta-feira');
    assert.equal(weekdayOf('2000-02-29'), 'terça-feira');
    assert.equal(UF_OPTIONS.length, 27);
});

// Dias úteis (spec/business-days.json)

{
    const spec = await readSpec('business-days');
    check(`business-days: todos os casos do spec/business-days.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'business-days');
        for (const c of spec.cases) {
            const a = c.args;
            const label = `${c.function} ${JSON.stringify(a)}`;
            const options = { uf: a.uf, optional: a.optional };
            const run = {
                isBusinessDay: () => isBusinessDay(a.date, options),
                addBusinessDays: () => addBusinessDays(a.date, a.amount, options),
                businessDaysBetween: () => businessDaysBetween(a.start, a.end, options),
                nextBusinessDay: () => nextBusinessDay(a.date, options),
            }[c.function];
            assert.ok(run, label);
            if (c.error) assert.throws(run, label);
            else assert.deepEqual(run(), c.expected, label);
            // A ferramenta roda addBusinessDays() e businessDaysBetween().
            let tool = null;
            if (c.function === 'addBusinessDays') {
                tool = addDays(a.date, a.amount, a.uf ?? '', a.optional ?? false);
            }
            if (c.function === 'businessDaysBetween') {
                tool = countDays(a.start, a.end, a.uf ?? '', a.optional ?? false);
            }
            if (tool) {
                assert.equal(tool.ok, !c.error, label);
                if (!c.error) assert.equal(tool.value, c.expected, label);
            }
        }
    });
}

check('business-days: a ferramenta recusa o que não é data nem número inteiro', () => {
    assert.equal(addDays('2026-01-02', 1.5, '', false).ok, false);
    assert.equal(addDays('2026-01-02', '', '', false).value, '2026-01-02');
    assert.equal(addDays('', 1, '', false).ok, false);
    assert.equal(countDays('2026-01-01', '', '', false).ok, false);
    assert.equal(countDays('2026-01-01', '2026-12-31', 'SP', true).value, 248);
});

// Por extenso (spec/number-to-words.json)

{
    const spec = await readSpec('number-to-words');
    check(
        `number-to-words: todos os casos do spec/number-to-words.json (${spec.cases.length})`,
        () => {
            assert.equal(spec.document, 'number-to-words');
            const fns = { cardinal, currency, ordinal };
            for (const c of spec.cases) {
                const { value, ...options } = c.args;
                const label = `${c.function} ${JSON.stringify(c.args)}`;
                const run = () => fns[c.function](value, options);
                if (c.error) assert.throws(run, label);
                else assert.equal(run(), c.expected, label);
                // A ferramenta recebe texto: um texto sem espaços em volta vai como está.
                if (typeof value === 'string' && value.trim() === value) {
                    const r = spell(c.function, value, {
                        feminine: options.feminine ?? false,
                        alternateFourteen: options.alternateFourteen ?? false,
                    });
                    assert.equal(r.ok, !c.error, label);
                    if (!c.error) assert.equal(r.text, c.expected, label);
                }
            }
        },
    );
}

check('number-to-words: os modos, os exemplos e a ferramenta', () => {
    assert.deepEqual(
        SPELL_MODES.map((m) => m.value),
        ['cardinal', 'currency', 'ordinal'],
    );
    for (const mode of SPELL_MODES) {
        for (const example of mode.examples) {
            assert.equal(
                spell(mode.value, example, { feminine: false, alternateFourteen: false }).ok,
                true,
                example,
            );
        }
    }
    assert.equal(
        spell('currency', ' 1,5 ', { feminine: false, alternateFourteen: false }).text,
        'um real e cinquenta centavos',
    );
    assert.equal(
        spell('cardinal', '14', { feminine: false, alternateFourteen: true }).text,
        'quatorze',
    );
    assert.equal(
        spell('ordinal', '2', { feminine: true, alternateFourteen: false }).text,
        'segunda',
    );
    assert.equal(spell('cardinal', '', { feminine: false, alternateFourteen: false }).ok, false);
    assert.equal(spell('ordinal', '2000', { feminine: false, alternateFourteen: false }).ok, false);
});

// DDD (spec/ddd.json)

{
    const spec = await readSpec('ddd');
    check(
        `ddd: every case of spec/ddd.json (${spec.cases.length} codes, ${spec.byUf.length} states)`,
        () => {
            assert.equal(spec.document, 'ddd');
            for (const c of spec.cases) {
                const r = lookupDdd(c.input);
                assert.equal(r.valid, c.valid, JSON.stringify(c.input));
                assert.deepEqual(r.info, c.valid ? c.info : null, JSON.stringify(c.input));
            }
            for (const c of spec.byUf) assert.deepEqual(byUf(c.uf), c.ddds, JSON.stringify(c.uf));
            const groups = dddGroups();
            assert.equal(
                groups.reduce((sum, g) => sum + g.codes.length, 0),
                spec.count,
            );
            assert.equal(groups.length, 27);
            assert.deepEqual(groups.find((g) => g.uf === 'SP').codes, byUf('SP'));
            assert.equal(describeUf('MT'), 'MT (Mato Grosso)');
        },
    );
}

// Agência e conta (spec/bank-account.json)

{
    const spec = await readSpec('bank-account');
    check(`bank-account: todos os casos do spec/bank-account.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'bank-account');
        for (const c of spec.cases) {
            const label = JSON.stringify([c.bank, c.branch, c.account]);
            const r = inspectAccount(c.bank, c.branch, c.account);
            assert.equal(r.valid, c.valid, label);
            assert.equal(r.result.reason, c.reason ?? null, label);
            assert.equal(r.result.field, c.field ?? null, label);
            assert.deepEqual(
                { bank: r.result.bank, branch: r.result.branch, account: r.result.account },
                c.normalized,
                label,
            );
            assert.deepEqual({ ...r.formatted }, c.formatted, label);
            if (c.valid) assert.equal(r.reasonText, null, label);
            else assert.ok(r.reasonText, label);
        }
    });
}

check('bank-account: os bancos da ferramenta, os exemplos e o gerador', () => {
    assert.deepEqual(
        BANKS.map((bank) => bank.code),
        supportedBanks(),
    );
    for (const bank of BANKS) {
        assert.equal(bankInfo(bank.code), bank);
        const { branch, account } = bank.example;
        assert.equal(inspectAccount(bank.code, branch, account).valid, true, bank.code);
        for (const formatted of [false, true]) {
            const items = generateAccounts(bank.code, 20, formatted);
            assert.equal(items.length, 20);
            for (const item of items) {
                assert.equal(inspectAccount(bank.code, item.branch, item.account).valid, true);
                if (formatted) assert.match(item.account, /-[0-9XP]$/);
                else assert.doesNotMatch(`${item.branch}${item.account}`, /-/);
            }
        }
    }
    assert.equal(bankInfo('104'), undefined);
    assert.equal(generateAccounts('341', 0, false).length, 1);
    assert.equal(generateAccounts('341', 500, false).length, 100);
    assert.equal(
        accountLine({ branch: '1234-3', account: '00012345-5' }),
        'agência 1234-3, conta 00012345-5',
    );
    assert.equal(inspectAccount('104', '1234', '1').result.reason, 'unsupported_bank');
    for (const reason of [
        'unsupported_bank',
        'invalid_format',
        'wrong_length',
        'bad_check_digit',
    ]) {
        assert.ok(explainAccountReason(reason, 'account'), reason);
    }
    assert.match(explainAccountReason('bad_check_digit', 'branch'), /agência/);
    assert.equal(explainAccountReason(null, null), null);
});

// Dados de teste (spec/fake-data.json)

{
    const spec = await readSpec('fake-data');
    const fns = { person, company, vehicle, paymentCard };
    // O formulário da ferramenta para as opções de um caso, ou null quando o formulário não tem
    // campo para alguma delas (minAge e maxAge).
    const formOf = (fn, options) => {
        const known = ['seed', 'referenceDate', 'formatted', 'uf', 'sex', 'pix'];
        known.push('alphanumeric', 'oldPlate', 'brand');
        if (Object.keys(options).some((key) => !known.includes(key))) return null;
        return {
            ...defaultForm(),
            kind: fn,
            uf: options.uf ?? '',
            seed: options.seed === undefined ? '' : String(options.seed),
            referenceDate: options.referenceDate ?? '',
            formatted: options.formatted === true,
            sex: options.sex ?? '',
            pix: options.pix ?? '',
            alphanumeric: options.alphanumeric === true,
            oldPlate: options.oldPlate === true,
            brand: options.brand ?? 'visa',
        };
    };
    check(
        `fake-data: todos os casos do spec/fake-data.json (${spec.cases.length} cases, ${spec.sequences.length} sequências, ${spec.errors.length} erros)`,
        () => {
            assert.equal(spec.document, 'fake-data');
            let viaTool = 0;
            for (const c of spec.cases) {
                const label = `${c.function} ${JSON.stringify(c.options)}`;
                assert.deepEqual(fns[c.function](c.options), c.output, label);
                const form = formOf(c.function, c.options);
                if (form === null) continue;
                const r = generateRecord(form);
                assert.equal(r.ok, true, label);
                assert.deepEqual(r.record, c.output, label);
                assert.deepEqual(JSON.parse(r.json), c.output, label);
                viaTool++;
            }
            assert.ok(
                viaTool >= spec.cases.length - 6,
                `só ${viaTool} casos passaram pela ferramenta`,
            );
            for (const s of spec.sequences) {
                const outputs = withSeed(s.seed, () =>
                    s.calls.map((call) => fns[call.function](call.options)),
                );
                assert.deepEqual(outputs, s.outputs, `sequência ${s.seed}`);
            }
            for (const e of spec.errors) {
                const label = `${e.function} ${JSON.stringify(e.options)}`;
                assert.throws(() => fns[e.function](e.options), label);
            }
        },
    );
}

check('fake-data: a ferramenta, as opções e os erros', () => {
    assert.deepEqual(
        RECORD_KINDS.map((k) => k.value),
        ['person', 'company', 'vehicle', 'paymentCard'],
    );
    const form = {
        ...defaultForm(),
        seed: '42',
        referenceDate: '2026-12-23',
        uf: 'MT',
        pix: 'email',
    };
    assert.deepEqual(optionsOf(form), {
        seed: 42,
        referenceDate: '2026-12-23',
        formatted: true,
        uf: 'MT',
        pix: 'email',
    });
    const r = generateRecord(form);
    assert.equal(r.ok, true);
    assert.equal(r.record.name, 'Rodrigo Teixeira Marques');
    assert.equal(r.record.cpf, '268.428.731-77');
    assert.equal(r.record.mobile, '(65) 99176-2416');
    assert.equal(
        r.call,
        "person({ seed: 42, referenceDate: '2026-12-23', formatted: true, uf: 'MT', pix: 'email' })",
    );
    const fields = recordFields(r.record);
    assert.equal(fields.length, 16);
    for (const field of fields) assert.ok(FIELD_LABELS[field.key], field.key);
    assert.equal(fields.find((f) => f.key === 'uf').value, 'MT (Mato Grosso)');
    assert.equal(
        fields.find((f) => f.key === 'pix').value,
        'rodrigo.marques40@example.com (E-mail)',
    );
    assert.equal(fields.find((f) => f.key === 'sex').value, 'M (masculino)');

    // As opções de um tipo não vazam para outro.
    assert.deepEqual(optionsOf({ ...form, kind: 'vehicle' }), {
        seed: 42,
        referenceDate: '2026-12-23',
        formatted: true,
    });
    const card = generateRecord({ ...form, kind: 'paymentCard', brand: 'mastercard' });
    assert.deepEqual(card.record, {
        number: '5348 6152 6842 8732',
        brand: 'mastercard',
        expiry: '03/31',
    });
    assert.equal(recordFields(card.record).find((f) => f.key === 'brand').value, 'Mastercard');

    // Sem semente, dados novos a cada vez; em todo tipo, sai um registro.
    for (const kind of RECORD_KINDS) {
        const out = generateRecord({ ...defaultForm(), kind: kind.value });
        assert.equal(out.ok, true, kind.value);
        for (const field of recordFields(out.record)) assert.ok(FIELD_LABELS[field.key]);
    }
    assert.equal(generateRecord({ ...defaultForm(), seed: '4,2' }).ok, false);
    assert.equal(generateRecord({ ...defaultForm(), seed: '9007199254740992' }).ok, false);
    assert.match(generateRecord({ ...defaultForm(), uf: 'XX' }).error, /27 UFs/);
    assert.equal(generateRecord({ ...defaultForm(), referenceDate: '1899-12-31' }).ok, false);
    assert.equal(recordFields({ pix: null })[0].value, 'nenhuma');
    assert.equal(literal("d'Ávila"), "'d\\'Ávila'");
    assert.equal(literal(42), '42');
    assert.equal(literal(true), 'true');
});

// Bancos, estados e municípios, NCM e CFOP: as ferramentas que baixam a tabela do pacote quando
// aparecem na tela (tools/banks.ts, ibge.ts, ncm.ts e cfop.ts), contra todos os casos do spec.

{
    const spec = await readSpec('banks');
    const { findByCode, findByIspb, all } = banksTool;
    check(
        `banks: todos os casos do spec/banks.json (${spec.codeCases.length} códigos, ${spec.ispbCases.length} ISPBs)`,
        () => {
            assert.equal(spec.document, 'banks');
            for (const c of spec.codeCases) {
                assert.deepEqual(findByCode(c.input), c.bank, JSON.stringify(c.input));
                if (typeof c.input === 'string') {
                    assert.deepEqual(banksTool.lookupBank('code', c.input).bank, c.bank);
                }
            }
            for (const c of spec.ispbCases) {
                assert.deepEqual(findByIspb(c.input), c.bank, JSON.stringify(c.input));
                if (typeof c.input === 'string') {
                    assert.deepEqual(banksTool.lookupBank('ispb', c.input).bank, c.bank);
                }
            }
            const list = all();
            assert.equal(list.length, spec.count);
            assert.equal(list.filter((bank) => bank.code !== null).length, spec.withCode);
            assert.deepEqual(list[0], spec.first);
            assert.deepEqual(list.at(-1), spec.last);
        },
    );
}

check('banks: a ferramenta, os exemplos, os sem código e o filtro por nome', () => {
    const { lookupBank, bankFacts, banksWithoutCode, filterBanksByName, BANK_EXAMPLES } = banksTool;
    for (const by of ['code', 'ispb']) {
        const examples = BANK_EXAMPLES[by];
        assert.notEqual(lookupBank(by, examples[0]).bank, null, `${by} ${examples[0]}`);
        assert.equal(lookupBank(by, examples.at(-1)).bank, null, `${by} ${examples.at(-1)}`);
    }
    assert.equal(lookupBank('code', ' 1 ').call, "findByCode(' 1 ')");
    assert.equal(lookupBank('ispb', '208').call, "findByIspb('208')");
    assert.equal(lookupBank('ispb', '00038121').bank.code, null);
    const facts = bankFacts(lookupBank('code', '001').bank);
    assert.deepEqual(
        facts.map((f) => f.label),
        [
            'nome reduzido',
            'nome extenso',
            'código',
            'ISPB',
            'na Compe',
            'acesso ao STR',
            'início da operação',
        ],
    );
    assert.equal(facts.find((f) => f.label === 'início da operação').value, '22/04/2002');
    assert.equal(
        bankFacts(lookupBank('ispb', '00038121').bank).find((f) => f.label === 'código').value,
        'sem código de três dígitos',
    );
    const without = banksWithoutCode();
    assert.equal(without.length, 10);
    assert.deepEqual(
        without.map((bank) => bank.shortName),
        [
            'Selic',
            'Bacen',
            'CIP SA Siloc',
            'CIP SA Sitraf',
            'CERC S.A.',
            'Balcão B3',
            'CIP SA C3',
            'CSDBR',
            'Câmara B3',
            'Câmbio B3',
        ],
    );
    const caixa = filterBanksByName('caixa economica');
    assert.ok(caixa.banks.some((bank) => bank.code === '104'));
    const many = filterBanksByName('banco');
    assert.ok(many.total > many.banks.length);
    assert.equal(many.banks.length, 20);
    assert.deepEqual(filterBanksByName('   '), { total: 0, banks: [] });
});

{
    const spec = await readSpec('ibge');
    const t = ibgeTool;
    const total =
        spec.findState.length +
        spec.findMunicipality.length +
        spec.isValidMunicipalityCode.length +
        spec.municipalities.length +
        spec.searchMunicipalities.length;
    check(`ibge: todos os casos do spec/ibge.json (${total})`, () => {
        assert.equal(spec.document, 'ibge');
        assert.deepEqual(t.states(), spec.states);
        for (const c of spec.findState) {
            assert.deepEqual(t.findState(c.input), c.state, JSON.stringify(c.input));
        }
        for (const c of spec.findMunicipality) {
            assert.deepEqual(t.findMunicipality(c.input), c.municipality, JSON.stringify(c.input));
        }
        for (const c of spec.isValidMunicipalityCode) {
            assert.equal(t.isValidMunicipalityCode(c.input), c.valid, JSON.stringify(c.input));
            if (typeof c.input === 'string') {
                assert.equal(t.checkMunicipalityCode(c.input).valid, c.valid, c.input);
            }
        }
        for (const c of spec.municipalities) {
            const list = 'uf' in c ? t.municipalities(c.uf) : t.municipalities();
            assert.equal(list.length, c.count, JSON.stringify(c.uf));
            if ('first' in c) {
                assert.equal(list[0].code, c.first);
                assert.equal(list.at(-1).code, c.last);
            }
        }
        for (const c of spec.searchMunicipalities) {
            const found =
                'uf' in c ? t.searchMunicipalities(c.name, c.uf) : t.searchMunicipalities(c.name);
            assert.deepEqual(
                found.map((m) => m.code),
                c.codes,
                `${JSON.stringify(c.name)} ${JSON.stringify(c.uf)}`,
            );
            // No seletor da ferramenta, '' é "Todos"; no pacote, uma UF vazia não existe.
            if ((typeof c.uf === 'string' && c.uf !== '') || !('uf' in c)) {
                const viaTool = t.searchByName(c.name, c.uf ?? '', 10_000);
                assert.deepEqual(
                    viaTool.municipalities.map((m) => m.code),
                    c.codes,
                );
            }
        }
        assert.equal(t.municipalities().length, spec.municipalityCount);
    });

    check('ibge: os nove códigos fora da regra do dígito e a conferência da ferramenta', () => {
        assert.deepEqual([...t.CHECK_DIGIT_EXCEPTIONS], spec.checkDigitExceptions);
        assert.equal(spec.checkDigitExceptions.length, 9);
        let ruled = 0;
        for (const m of t.municipalities()) {
            const digits = String(m.code);
            const exception = t.CHECK_DIGIT_EXCEPTIONS.includes(m.code);
            const follows = t.expectedCheckDigit(digits) === Number(digits[6]);
            assert.equal(follows, !exception, digits);
            assert.equal(
                t.checkMunicipalityCode(digits).verdict,
                exception ? 'exception' : 'found',
            );
            if (follows) ruled++;
        }
        assert.equal(ruled, spec.municipalityCount - 9);
        assert.equal(t.expectedCheckDigit('510340'), 3);
        assert.deepEqual(
            t.CODE_EXAMPLES.map((code) => t.checkMunicipalityCode(code).verdict),
            ['found', 'bad_check_digit', 'exception', 'found', 'unknown_uf', 'invalid_format'],
        );
        assert.equal(t.checkMunicipalityCode('5103404').expectedDigit, 3);
        // Um código com a forma, a UF e o dígito certos, mas fora da tabela.
        let outside = null;
        for (let n = 510000; n < 520000 && outside === null; n++) {
            const code = `${n}${t.expectedCheckDigit(String(n))}`;
            if (t.findMunicipality(code) === null) outside = code;
        }
        const unknown = t.checkMunicipalityCode(outside);
        assert.equal(unknown.verdict, 'unknown');
        assert.equal(unknown.valid, true);
        assert.equal(unknown.municipality, null);
        for (const example of t.SEARCH_EXAMPLES) {
            assert.ok(t.searchByName(example, '').total > 0, example);
        }
        assert.equal(t.searchByName('sao paulo', '').municipalities[0].name, 'São Paulo');
        assert.equal(t.searchByName('a', '', 25).municipalities.length, 25);
        assert.deepEqual(t.stateSummary('MT'), {
            state: { code: 51, uf: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste' },
            count: 142,
        });
        assert.equal(t.stateSummary('XX'), null);
    });
}

{
    const spec = await readSpec('ncm');
    const t = ncmTool;
    const total =
        spec.cases.length +
        spec.format.length +
        spec.chapter.length +
        spec.search.length +
        spec.searchLimitErrors.length +
        spec.isValidOn.length +
        spec.dateErrors.length;
    check(`ncm: todos os casos do spec/ncm.json (${total})`, () => {
        assert.equal(spec.document, 'ncm');
        for (const c of spec.cases) {
            assert.equal(t.isValid(c.input), c.valid, c.input);
            assert.deepEqual(t.find(c.input), c.find ?? null, c.input);
            const lookup = t.lookupNcm(c.input);
            if (lookup.kind === 'code') {
                assert.deepEqual(lookup.info, c.find ?? null, c.input);
                assert.equal(lookup.valid, c.valid, c.input);
            }
        }
        for (const c of spec.format) assert.equal(t.format(c.input), c.formatted, c.input);
        for (const c of spec.chapter) assert.deepEqual(t.chapter(c.input), c.chapter, c.input);
        for (const c of spec.search) {
            const found = 'limit' in c ? t.search(c.text, c.limit) : t.search(c.text);
            assert.deepEqual(
                found.map((item) => item.code),
                c.codes,
                c.text,
            );
        }
        for (const limit of spec.searchLimitErrors) {
            assert.throws(() => t.search('cavalos', limit), RangeError);
        }
        for (const c of spec.isValidOn) {
            assert.equal(t.isValidOn(c.input, c.date), c.valid, `${c.input} ${c.date}`);
            const viaTool = t.inForceOn(c.input, c.date);
            if (/^\d{4}-\d{2}-\d{2}$/.test(c.date)) {
                assert.deepEqual(viaTool, { ok: true, value: c.valid }, `${c.input} ${c.date}`);
            }
        }
        for (const date of spec.dateErrors) {
            assert.throws(() => t.isValidOn('01012100', date), date);
            assert.equal(t.inForceOn('01012100', date).ok, false, date);
        }
    });

    check('ncm: a ferramenta lê código ou texto e mostra a hierarquia', () => {
        for (const example of t.NCM_EXAMPLES) {
            const lookup = t.lookupNcm(example);
            if (lookup.kind === 'search') assert.ok(lookup.results.length > 0, example);
        }
        const horse = t.lookupNcm('0101.21.00');
        assert.equal(horse.kind, 'code');
        assert.equal(horse.valid, true);
        assert.equal(horse.eightDigits, true);
        assert.deepEqual(
            horse.info.hierarchy.map((item) => t.levelOf(item.code)),
            ['capítulo', 'posição', 'subposição'],
        );
        assert.equal(t.levelOf(horse.info.code), 'subitem');
        const honey = t.lookupNcm('0409.00.00');
        assert.deepEqual(
            honey.info.hierarchy.map((item) => item.code),
            ['04'],
        );
        const position = t.lookupNcm('0101');
        assert.equal(position.valid, false);
        assert.equal(position.eightDigits, false);
        assert.equal(position.info.description, 'Cavalos, asininos e muares, vivos.');
        const gone = t.lookupNcm('0207.12.00');
        assert.equal(gone.info, null);
        assert.equal(gone.chapter.code, '02');
        assert.deepEqual(t.inForceOn('0207.12.00', '2023-03-31'), { ok: true, value: true });
        assert.deepEqual(t.inForceOn('0207.12.00', '2023-04-01'), { ok: true, value: false });
        assert.equal(t.inForceOn('0207.12.00', '2022-03-31').ok, false);
        assert.equal(t.inForceOn('0207.12.00', '2023-02-30').ok, false);
        assert.equal(t.inForceOn('0207.12.00', '').ok, false);
        const many = t.lookupNcm('outros', 25);
        assert.equal(many.kind, 'search');
        assert.equal(many.results.length, 25);
        assert.equal(many.more, true);
        assert.deepEqual(t.lookupNcm('xyzxyz'), { kind: 'search', results: [], more: false });
    });
}

{
    const spec = await readSpec('cfop');
    const t = cfopTool;
    const total = spec.find.length + spec.isValid.length + spec.format.length + spec.search.length;
    check(`cfop: todos os casos do spec/cfop.json (${total})`, () => {
        assert.equal(spec.document, 'cfop');
        const list = t.all();
        assert.equal(list.length, spec.count);
        assert.deepEqual(
            list.map((entry) => entry.code),
            spec.codes,
        );
        for (const c of spec.find) {
            assert.deepEqual(t.find(c.input), c.info ?? null, JSON.stringify(c.input));
        }
        for (const c of spec.isValid) {
            const label = `${JSON.stringify(c.input)} ${c.date}`;
            if (c.error) {
                assert.throws(() => t.isValid(c.input, c.date), label);
                if (typeof c.input === 'string' && t.format(c.input) !== null) {
                    assert.equal(t.lookupCfop(c.input, c.date).valid, null, label);
                }
                continue;
            }
            const valid = 'date' in c ? t.isValid(c.input, c.date) : t.isValid(c.input);
            assert.equal(valid, c.valid, label);
            // Um texto sem a forma de CFOP vai para a busca, não para isValid().
            if (typeof c.input === 'string' && 'date' in c && t.format(c.input) !== null) {
                assert.equal(t.lookupCfop(c.input, c.date).valid, c.valid, label);
            }
        }
        for (const c of spec.format) {
            assert.equal(t.format(c.input), c.formatted, JSON.stringify(c.input));
        }
        for (const c of spec.search) {
            assert.deepEqual(
                t.search(c.text).map((entry) => entry.code),
                c.codes,
                c.text,
            );
        }
    });

    check('cfop: a ferramenta lê código ou texto, com a operação e os indicadores', () => {
        for (const example of t.CFOP_EXAMPLES) {
            const lookup = t.lookupCfop(example, '2026-12-24');
            if (lookup.kind === 'search') assert.ok(lookup.total > 0, example);
        }
        const sale = t.lookupCfop('5102', '2026-12-24');
        assert.equal(sale.kind, 'code');
        assert.equal(sale.formatted, '5.102');
        assert.equal(sale.valid, true);
        assert.equal(t.describeOperation(sale.info), 'Saída, dentro do estado');
        assert.ok(t.activeFlags(sale.info).some((flag) => flag.column === 'indNFe'));
        assert.equal(t.lookupCfop('5452', '2019-11-30').valid, false);
        assert.equal(t.lookupCfop('5452', '2019-12-01').valid, true);
        const missing = t.lookupCfop('5100', '2026-12-24');
        assert.equal(missing.info, null);
        assert.equal(missing.formatted, '5.100');
        assert.equal(t.lookupCfop('5102', '2026-02-30').valid, null);
        const fuel = t.lookupCfop('combustiveis armazenagem', '2026-12-24');
        assert.equal(fuel.total, 12);
        const many = t.lookupCfop('a', '2026-12-24', 30);
        assert.equal(many.results.length, 30);
        assert.ok(many.total > 30);
        assert.equal(t.CFOP_FLAGS.length, 9);
        for (const entry of t.all()) {
            assert.ok(t.describeOperation(entry).includes(','), entry.code);
            for (const flag of t.activeFlags(entry)) assert.ok(flag.label, entry.code);
        }
    });
}

check('os números de qualidade somam certo e batem com os arquivos do spec', () => {
    assert.equal(
        totalSpecCases,
        specCases.reduce((sum, item) => sum + item.cases, 0),
    );
    assert.equal(totalSpecCases, 2663);
    assert.equal(specCases.length, 28);
});

const byLink = Object.fromEntries(specCases.map((item) => [item.link, item.cases]));
for (const name of [
    'cpf',
    'cnpj',
    'pix',
    'ie',
    ...DOC_IDS,
    'holidays',
    'business-days',
    'number-to-words',
    'ddd',
    'bank-account',
    'fake-data',
    'banks',
    'ibge',
    'ncm',
    'cfop',
]) {
    const spec = await readSpec(name);
    // As listas de casos de cada arquivo; as cópias da tabela (states, codes) não contam.
    const count = [
        'cases',
        'stateCases',
        'buildCases',
        'byUf',
        'sequences',
        'errors',
        'codeCases',
        'ispbCases',
        'findState',
        'findMunicipality',
        'isValidMunicipalityCode',
        'municipalities',
        'searchMunicipalities',
        'format',
        'chapter',
        'search',
        'searchLimitErrors',
        'isValidOn',
        'dateErrors',
        'find',
        'isValid',
    ].reduce((sum, key) => sum + (spec[key]?.length ?? 0), 0);
    check(`qualidade: ${name} tem ${count} casos do spec na home`, () => {
        assert.equal(byLink[`/bibliotecas/${name}`], count);
    });
}

// Catálogo e páginas: cada pacote do catálogo tem a sua página, e cada página mostra as abas das
// linguagens em que o pacote existe (e só elas).
const tabOf = {
    ts: '```ts [TypeScript]',
    php: '```php [PHP]',
    python: '```python [Python]',
    java: '```java [Java]',
};
for (const lib of libraries) {
    const languages = lib.languages ?? allLanguages;
    check(`catálogo: ${lib.name} tem página, em ${languages.join(', ')}`, () => {
        assert.equal(lib.link, `/bibliotecas/${lib.name}`);
        const page = readFileSync(join(root, 'site', 'bibliotecas', `${lib.name}.md`), 'utf8');
        // A CLI só tem exemplos de terminal, sem abas de linguagem.
        for (const language of lib.name === 'cli' ? [] : allLanguages) {
            const expected = languages.includes(language);
            assert.equal(page.includes(tabOf[language]), expected, `${lib.name}: aba ${language}`);
        }
        assert.match(page, /<Badge type="warning" text="Pré-lançamento" \/>/);
        assert.doesNotMatch(page, /text="Disponível"/);
    });
}

// Os endereços antigos das bibliotecas (bibliotecas/[old].md) levam a uma página que existe, e
// nenhum deles tem mais página própria.
check('endereços antigos: cada um leva a uma biblioteca do catálogo', () => {
    const names = new Set(libraries.map((lib) => lib.name));
    for (const [old, name] of Object.entries(movedLibraries)) {
        assert.ok(names.has(name), `${old} -> ${name}`);
        assert.ok(!names.has(old), old);
        assert.equal(existsSync(join(root, 'site', 'bibliotecas', `${old}.md`)), false, old);
    }
    assert.equal(Object.keys(movedLibraries).length, 8);
});

await rm(out, { recursive: true, force: true });
console.log(`\n${checks} verificações passaram.`);
