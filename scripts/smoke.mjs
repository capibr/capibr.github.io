// Smoke test for the browser tools: bundles the logic behind /ferramentas with
// the vendored libraries (the same aliases the VitePress config uses) and runs
// it in Node against known values, taken from the spec files of capibr/br
// (spec/cpf.json, cnpj.json, pix.json and ie.json), and against every case of
// the spec files of the other packages (documents, feriados, dias-uteis,
// extenso, ddd, conta-bancaria and gerador), synced to vendor/capibr/spec. Run
// with `npm test`.
import assert from 'node:assert/strict';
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
            `export * from ${JSON.stringify(join(tools, 'calendario.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'extenso.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ddd.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ufs.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'conta-bancaria.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'gerador.ts'))};`,
            `export * from ${JSON.stringify(join(root, 'site', '.vitepress', 'theme', 'data', 'quality.ts'))};`,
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
                'placa',
                'pis',
                'cns',
                'titulo-eleitor',
                'certidao',
                'cartao',
                'cep',
                'boleto',
                'pix-copia-e-cola',
                'chave-nfe',
                'feriados',
                'dias-uteis',
                'extenso',
                'ddd',
                'telefone',
                'rg',
                'conta-bancaria',
                'gerador',
            ].map((name) => [
                `@capibr/${name}`,
                join(root, 'vendor', 'capibr', name, 'src', 'index.ts'),
            ]),
        ),
    },
});

const {
    inspectCpf,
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
    numero,
    moeda,
    ordinal,
    spell,
    EXTENSO_MODES,
    lookupDdd,
    byUf,
    dddGroups,
    UF_OPTIONS,
    describeUf,
    BANKS,
    bankInfo,
    supportedBanks,
    inspectConta,
    generateContas,
    contaLine,
    explainContaReason,
    pessoa,
    empresa,
    veiculo,
    cartao,
    withSeed,
    GERADOR_KINDS,
    defaultForm,
    optionsOf,
    generateRecord,
    recordFields,
    FIELD_LABELS,
    literal,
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

check('529.982.247-25 is valid, region ES-RJ', () => {
    const r = inspectCpf('529.982.247-25');
    assert.equal(r.valid, true);
    assert.equal(r.reason, null);
    assert.equal(r.normalized, '52998224725');
    assert.equal(r.formatted, '529.982.247-25');
    assert.equal(r.region, 'ES-RJ');
    assert.deepEqual(r.regionStates, ['ES', 'RJ']);
    assert.deepEqual(r.meta, { uf: 'ES-RJ' });
});

check('52998224725 is formatted', () => {
    assert.equal(inspectCpf('52998224725').formatted, '529.982.247-25');
});

check('111.111.111-11 is known_invalid', () => {
    const r = inspectCpf('111.111.111-11');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'known_invalid');
    assert.ok(r.reasonText);
    assert.equal(r.meta, null);
});

check('529.982.247-24 is bad_check_digit', () => {
    assert.equal(inspectCpf('529.982.247-24').reason, 'bad_check_digit');
});

check('5299822472 is wrong_length', () => {
    assert.equal(inspectCpf('5299822472').reason, 'wrong_length');
});

check('every reason code has a pt-BR explanation for every document', () => {
    for (const code of Object.values(ReasonCode)) {
        assert.ok(reasonText[code], `missing text for ${code}`);
        for (const doc of ['cpf', 'cnpj', 'pix', 'ie']) {
            assert.ok(explainReason(doc, code), `missing text for ${doc} ${code}`);
        }
    }
    assert.equal(explainReason('cpf', null), null);
    assert.match(explainReason('cpf', 'wrong_length'), /11/);
    assert.match(explainReason('cnpj', 'wrong_length'), /14/);
});

check('generated CPFs are valid, masked or not, and clamped to 1..100', () => {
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

check('CNPJ: valid numeric and alphanumeric, with matriz and format in meta', () => {
    const cases = [
        ['84.773.274/0001-03', '84773274000103', '84.773.274/0001-03', true, false],
        ['  84 773.274//0001-03 \n\t', '84773274000103', '84.773.274/0001-03', true, false],
        ['10000765432131', '10000765432131', '10.000.765/4321-31', false, false],
        ['12.ABC.345/01DE-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['12.abc.345/01de-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['A0000000000032', 'A0000000000032', 'A0.000.000/0000-32', false, true],
        ['ZZZZZZZZZZZZ62', 'ZZZZZZZZZZZZ62', 'ZZ.ZZZ.ZZZ/ZZZZ-62', false, true],
    ];
    for (const [input, normalized, formatted, isMatriz, isAlphanumeric] of cases) {
        const r = inspectCnpj(input);
        assert.equal(r.valid, true, input);
        assert.equal(r.reason, null, input);
        assert.equal(r.normalized, normalized, input);
        assert.equal(r.formatted, formatted, input);
        assert.equal(r.isMatriz, isMatriz, input);
        assert.equal(r.isAlphanumeric, isAlphanumeric, input);
        assert.deepEqual(r.meta, { isMatriz, isAlphanumeric }, input);
    }
});

check('CNPJ: invalid ones give the spec reason', () => {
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
        assert.equal(r.isMatriz, null, input);
    }
});

check('CNPJ: generated ones are valid, numeric or alphanumeric, masked or not', () => {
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

// PIX (spec/pix.json)

check('PIX: valid keys of the five types, with the type in meta', () => {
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

check('PIX: invalid keys give the spec reason', () => {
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

check('PIX: a generated key of each type is valid and detected as that type', () => {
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

check('IE: the 27 states match the library, each with a valid example', () => {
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

check('IE: valid and invalid cases of the spec, BA, RS and 14-digit PE included', () => {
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

check('IE: a state that is not a UF is unknown_uf, not an exception', () => {
    for (const state of ['XX', '', 'S P', '99', 'sao paulo', 'constructor', '__proto__', 0, 99]) {
        const r = inspectIe('343173196450', state);
        assert.equal(r.valid, false, String(state));
        assert.equal(r.reason, 'unknown_uf', String(state));
        assert.ok(r.reasonText);
        assert.equal(r.meta, null);
    }
});

check('IE: generated ones are valid and follow the length and prefix of the state', () => {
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

// Home page demo (tools/detect.ts) and quality numbers (data/quality.ts)

check('home demo: reads 11 digits as CPF and letters or 14 characters as CNPJ', () => {
    assert.equal(detectKind('529.982.247-25'), 'cpf');
    assert.equal(detectKind('5299822472'), 'cpf');
    assert.equal(detectKind('84.773.274/0001-03'), 'cnpj');
    assert.equal(detectKind('12.abc.345/01de-35'), 'cnpj');
    assert.equal(detectKind(''), 'cpf');
});

check('home demo: verdicts, reasons and facts', () => {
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

// The other documents (tools/docs.ts), against every case of their spec files

// The cards of capibr/br commit 12b110d, whose valid values always have facts.
const NEW_DOC_IDS = ['boleto', 'pix-copia-e-cola', 'chave-nfe', 'telefone', 'rg'];
const DOC_IDS = [
    'cnh',
    'renavam',
    'placa',
    'titulo-eleitor',
    'certidao',
    'pis',
    'cns',
    'cartao',
    'cep',
    ...NEW_DOC_IDS,
];

check('docs: fourteen cards, each in exactly one group of the tools page', () => {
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

/** What the card passes to the package for a spec case (only the RG cases have options). */
function checkOf(c) {
    return { uf: c.uf ?? '', cin: c.cin ?? false };
}

/** The value of the fact with this label. */
function fact(r, label) {
    return r.facts.find((f) => f.label === label)?.value;
}

for (const id of DOC_IDS) {
    const spec = await readSpec(id);

    // The card has no empty UF (no UF is null), so the RG case with uf '' stays out.
    const cases = spec.cases.filter((c) => c.uf !== '');

    check(`${id}: every case of spec/${id}.json (${cases.length})`, () => {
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
            // The facts of the card come from parse() and info(), as the spec has them.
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
                case 'telefone':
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

    check(`${id}: the examples of the card come from the spec`, () => {
        const inputs = new Set(spec.cases.map((c) => c.input));
        const tool = DOC_TOOLS[id];
        for (const example of tool.examples) assert.ok(inputs.has(example), example);
        const verdicts = tool.examples.map((e) => inspectDoc(id, e).valid);
        assert.equal(verdicts[0], true, 'the first example is valid');
        assert.ok(verdicts.includes(false), 'at least one example is invalid');
    });

    check(`${id}: generated values are valid with every option, clamped to 1..100`, () => {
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

check('docs: facts of the cards', () => {
    assert.deepEqual(inspectDoc('placa', 'bra-1a23').facts, [
        { label: 'padrão', value: 'Mercosul' },
    ]);
    assert.deepEqual(inspectDoc('placa', 'abc-1234').facts, [
        { label: 'padrão', value: 'Antigo (cinza)' },
    ]);
    assert.deepEqual(inspectDoc('cns', '100 0000 0006 0018').facts, [
        { label: 'tipo', value: 'Definitivo' },
    ]);
    assert.deepEqual(inspectDoc('cns', '700 0000 0000 0005').facts, [
        { label: 'tipo', value: 'Provisório' },
    ]);
    assert.deepEqual(inspectDoc('cartao', '6362970000457013').facts, [
        { label: 'bandeira', value: 'Elo' },
    ]);
    assert.deepEqual(inspectDoc('cartao', '6011111111111117').facts, [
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

check('docs: the generators follow the choice (plate layout, card brand)', () => {
    for (const plate of generateDocs('placa', 20, { formatted: true, choice: 'old' })) {
        assert.match(plate, /^[A-Z]{3}-\d{4}$/);
        assert.equal(inspectDoc('placa', plate).meta.pattern, 'old');
    }
    for (const plate of generateDocs('placa', 20, { formatted: true, choice: 'mercosul' })) {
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
        for (const card of generateDocs('cartao', 20, { formatted: false, choice: brand })) {
            assert.equal(inspectDoc('cartao', card).meta.brand, brand, card);
        }
    }
    for (const cns of generateDocs('cns', 20, { formatted: false, choice: '' })) {
        assert.equal(inspectDoc('cns', cns).meta.type, 'provisional', cns);
    }
    assert.match(DOC_TOOLS.cartao.generateNote, /testes/);
    assert.equal(DOC_TOOLS.cartao.generateWarning, true);
});

check('docs: every reason code has a pt-BR explanation for the new documents', () => {
    for (const code of Object.values(ReasonCode)) {
        for (const doc of DOC_IDS) assert.ok(explainReason(doc, code), `${doc} ${code}`);
    }
    assert.match(explainReason('cep', 'wrong_length'), /8/);
    assert.match(explainReason('titulo-eleitor', 'unknown_uf'), /01 a 28/);
});

// The new cards: facts, choices and the Pix copia e cola builder

check('docs: facts of the new cards', () => {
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
    const arrecadacao = inspectDoc(
        'boleto',
        '83690000000-8 42500010987-5 65432109876-0 54321098765-6',
    );
    assert.equal(fact(arrecadacao, 'segmento'), '3 (Energia Elétrica e Gás)');
    assert.equal(fact(arrecadacao, 'valor'), 'R$ 42,50');
    assert.equal(
        fact(
            inspectDoc('boleto', '10490.00001 00000.000000 00000.000018 4 00000000000000'),
            'vencimento',
        ),
        'sem data (fator 0000)',
    );

    const chave = inspectDoc('chave-nfe', '35260712ABC34501DE35550010000000011123456784');
    assert.equal(fact(chave, 'documento'), 'NF-e (modelo 55)');
    assert.equal(fact(chave, 'UF'), 'SP (São Paulo), código 35');
    assert.equal(fact(chave, 'emissão'), '07/2026');
    assert.equal(fact(chave, 'emitente'), 'CNPJ 12.ABC.345/01DE-35');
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

    assert.deepEqual(inspectDoc('telefone', '(61) 3333-4444').facts, [
        { label: 'tipo', value: 'Fixo' },
        { label: 'DDD', value: '61' },
        { label: 'estado', value: 'DF (Distrito Federal)' },
        { label: 'E.164', value: '+556133334444' },
    ]);
    assert.deepEqual(inspectDoc('telefone', '190').facts, [{ label: 'tipo', value: 'Emergência' }]);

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

check('docs: the generators of the new cards follow the choice', () => {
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
        for (const phone of generateDocs('telefone', 10, { formatted: true, choice: value })) {
            assert.equal(inspectDoc('telefone', phone).meta.type, value, phone);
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
    // The builder takes the amount in reais, the txid and the message; the cases with other
    // options (CEP, MCC, unique) are left to the package's own tests.
    const supported = new Set([
        'key',
        'merchantName',
        'merchantCity',
        'amountInCents',
        'txid',
        'infoAdicional',
    ]);
    const cases = spec.buildCases.filter((c) =>
        Object.keys(c.options).every((k) => supported.has(k)),
    );
    check(`pix copia e cola: the builder against spec buildCases (${cases.length})`, () => {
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
                infoAdicional: o.infoAdicional ?? '',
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

// Feriados (spec/feriados.json)

/** The fields of a holiday that the spec pins. */
function pinned(h) {
    return { date: h.date, name: h.name, type: h.type, uf: h.uf };
}

{
    const spec = await readSpec('feriados');
    check(`feriados: every case of spec/feriados.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'feriados');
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
            // The tool: the list of the year, and the check of one date. The tool has no
            // empty UF (no UF is null), so the case with uf '' stays out.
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

check('feriados: the tool lists, filters and checks', () => {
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
    const carnaval = checkDate('2026-02-17', '', false).value;
    assert.equal(carnaval.holiday, false);
    assert.equal(carnaval.match.name, 'Carnaval (terça-feira)');
    assert.equal(carnaval.business, true);
    assert.equal(checkDate('2026-04-21', '', false).value.next.name, 'Dia Mundial do Trabalho');
    assert.equal(checkDate('', '', false).ok, false);
    assert.equal(weekdayOf('2026-12-25'), 'sexta-feira');
    assert.equal(weekdayOf('2000-02-29'), 'terça-feira');
    assert.equal(UF_OPTIONS.length, 27);
});

// Dias úteis (spec/dias-uteis.json)

{
    const spec = await readSpec('dias-uteis');
    check(`dias-uteis: every case of spec/dias-uteis.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'dias-uteis');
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
            // The tool runs addBusinessDays() and businessDaysBetween().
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

check('dias-uteis: the tool rejects what is not a date or a whole number', () => {
    assert.equal(addDays('2026-01-02', 1.5, '', false).ok, false);
    assert.equal(addDays('2026-01-02', '', '', false).value, '2026-01-02');
    assert.equal(addDays('', 1, '', false).ok, false);
    assert.equal(countDays('2026-01-01', '', '', false).ok, false);
    assert.equal(countDays('2026-01-01', '2026-12-31', 'SP', true).value, 248);
});

// Extenso (spec/extenso.json)

{
    const spec = await readSpec('extenso');
    check(`extenso: every case of spec/extenso.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'extenso');
        const fns = { numero, moeda, ordinal };
        for (const c of spec.cases) {
            const { value, ...options } = c.args;
            const label = `${c.function} ${JSON.stringify(c.args)}`;
            const run = () => fns[c.function](value, options);
            if (c.error) assert.throws(run, label);
            else assert.equal(run(), c.expected, label);
            // The tool takes text: a string without surrounding spaces goes as it is.
            if (typeof value === 'string' && value.trim() === value) {
                const r = spell(c.function, value, {
                    feminino: options.feminino ?? false,
                    quatorze: options.quatorze ?? false,
                });
                assert.equal(r.ok, !c.error, label);
                if (!c.error) assert.equal(r.text, c.expected, label);
            }
        }
    });
}

check('extenso: the modes, their examples and the tool', () => {
    assert.deepEqual(
        EXTENSO_MODES.map((m) => m.value),
        ['numero', 'moeda', 'ordinal'],
    );
    for (const mode of EXTENSO_MODES) {
        for (const example of mode.examples) {
            assert.equal(
                spell(mode.value, example, { feminino: false, quatorze: false }).ok,
                true,
                example,
            );
        }
    }
    assert.equal(
        spell('moeda', ' 1,5 ', { feminino: false, quatorze: false }).text,
        'um real e cinquenta centavos',
    );
    assert.equal(spell('numero', '14', { feminino: false, quatorze: true }).text, 'quatorze');
    assert.equal(spell('ordinal', '2', { feminino: true, quatorze: false }).text, 'segunda');
    assert.equal(spell('numero', '', { feminino: false, quatorze: false }).ok, false);
    assert.equal(spell('ordinal', '2000', { feminino: false, quatorze: false }).ok, false);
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

// Conta bancária (spec/conta-bancaria.json)

{
    const spec = await readSpec('conta-bancaria');
    check(`conta-bancaria: every case of spec/conta-bancaria.json (${spec.cases.length})`, () => {
        assert.equal(spec.document, 'conta-bancaria');
        for (const c of spec.cases) {
            const label = JSON.stringify([c.bank, c.agencia, c.conta]);
            const r = inspectConta(c.bank, c.agencia, c.conta);
            assert.equal(r.valid, c.valid, label);
            assert.equal(r.result.reason, c.reason ?? null, label);
            assert.equal(r.result.field, c.field ?? null, label);
            assert.deepEqual(
                { bank: r.result.bank, agencia: r.result.agencia, conta: r.result.conta },
                c.normalized,
                label,
            );
            assert.deepEqual({ ...r.formatted }, c.formatted, label);
            if (c.valid) assert.equal(r.reasonText, null, label);
            else assert.ok(r.reasonText, label);
        }
    });
}

check('conta-bancaria: the banks of the tool, their examples and the generator', () => {
    assert.deepEqual(
        BANKS.map((bank) => bank.code),
        supportedBanks(),
    );
    for (const bank of BANKS) {
        assert.equal(bankInfo(bank.code), bank);
        const { agencia, conta } = bank.example;
        assert.equal(inspectConta(bank.code, agencia, conta).valid, true, bank.code);
        for (const formatted of [false, true]) {
            const items = generateContas(bank.code, 20, formatted);
            assert.equal(items.length, 20);
            for (const item of items) {
                assert.equal(inspectConta(bank.code, item.agencia, item.conta).valid, true);
                if (formatted) assert.match(item.conta, /-[0-9XP]$/);
                else assert.doesNotMatch(`${item.agencia}${item.conta}`, /-/);
            }
        }
    }
    assert.equal(bankInfo('104'), undefined);
    assert.equal(generateContas('341', 0, false).length, 1);
    assert.equal(generateContas('341', 500, false).length, 100);
    assert.equal(
        contaLine({ agencia: '1234-3', conta: '00012345-5' }),
        'agência 1234-3, conta 00012345-5',
    );
    assert.equal(inspectConta('104', '1234', '1').result.reason, 'unsupported_bank');
    for (const reason of [
        'unsupported_bank',
        'invalid_format',
        'wrong_length',
        'bad_check_digit',
    ]) {
        assert.ok(explainContaReason(reason, 'conta'), reason);
    }
    assert.match(explainContaReason('bad_check_digit', 'agencia'), /agência/);
    assert.equal(explainContaReason(null, null), null);
});

// Gerador (spec/gerador.json)

{
    const spec = await readSpec('gerador');
    const fns = { pessoa, empresa, veiculo, cartao };
    // The tool's form for a case's options, or null when the form has no field for one of
    // them (minAge and maxAge).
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
        `gerador: every case of spec/gerador.json (${spec.cases.length} cases, ${spec.sequences.length} sequences, ${spec.errors.length} errors)`,
        () => {
            assert.equal(spec.document, 'gerador');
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
                `only ${viaTool} cases ran through the tool`,
            );
            for (const s of spec.sequences) {
                const outputs = withSeed(s.seed, () =>
                    s.calls.map((call) => fns[call.function](call.options)),
                );
                assert.deepEqual(outputs, s.outputs, `sequence ${s.seed}`);
            }
            for (const e of spec.errors) {
                const label = `${e.function} ${JSON.stringify(e.options)}`;
                assert.throws(() => fns[e.function](e.options), label);
            }
        },
    );
}

check('gerador: the tool, its options and its errors', () => {
    assert.deepEqual(
        GERADOR_KINDS.map((k) => k.value),
        ['pessoa', 'empresa', 'veiculo', 'cartao'],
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
        "pessoa({ seed: 42, referenceDate: '2026-12-23', formatted: true, uf: 'MT', pix: 'email' })",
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

    // The options of one kind do not leak into another.
    assert.deepEqual(optionsOf({ ...form, kind: 'veiculo' }), {
        seed: 42,
        referenceDate: '2026-12-23',
        formatted: true,
    });
    const card = generateRecord({ ...form, kind: 'cartao', brand: 'mastercard' });
    assert.deepEqual(card.record, {
        number: '5348 6152 6842 8732',
        brand: 'mastercard',
        expiry: '03/31',
    });
    assert.equal(recordFields(card.record).find((f) => f.key === 'brand').value, 'Mastercard');

    // Without a seed, fresh data every time; for every kind, a record comes out.
    for (const kind of GERADOR_KINDS) {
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

check('quality numbers add up and match the spec files', () => {
    assert.equal(
        totalSpecCases,
        specCases.reduce((sum, item) => sum + item.cases, 0),
    );
    assert.equal(totalSpecCases, 1981);
    assert.equal(specCases.length, 24);
});

const byLink = Object.fromEntries(specCases.map((item) => [item.link, item.cases]));
for (const name of [
    'cpf',
    'cnpj',
    'pix',
    'ie',
    ...DOC_IDS,
    'feriados',
    'dias-uteis',
    'extenso',
    'ddd',
    'conta-bancaria',
    'gerador',
]) {
    const spec = await readSpec(name);
    const count =
        spec.cases.length +
        (spec.stateCases?.length ?? 0) +
        (spec.buildCases?.length ?? 0) +
        (spec.byUf?.length ?? 0) +
        (spec.sequences?.length ?? 0) +
        (spec.errors?.length ?? 0);
    check(`quality: ${name} has ${count} spec cases on the home page`, () => {
        assert.equal(byLink[`/bibliotecas/${name}`], count);
    });
}

await rm(out, { recursive: true, force: true });
console.log(`\n${checks} checks passed.`);
