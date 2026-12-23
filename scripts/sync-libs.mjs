// Copies the TypeScript source of the Capibr packages the site runs in the
// browser (the tools under /ferramentas) and their spec cases (for npm test)
// into vendor/capibr/, from a local clone of github.com/capibr/br. The copies are committed, so the site builds
// in CI without that repository.
//
// Usage: CAPIBR_BR_PATH=/path/to/br node scripts/sync-libs.mjs
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vendorDir = join(root, 'vendor', 'capibr');

// Packages copied, in dependency order (pix uses cpf and cnpj; pix-copia-e-cola
// uses pix; chave-nfe uses cpf and cnpj; rg uses cpf; dias-uteis uses feriados;
// telefone uses ddd; feriados and extenso use nothing; gerador uses core and
// fifteen document packages, so it comes last; every other package uses only
// core). Each entry is packages/js/<name>/src.
const packages = [
    'core',
    'cpf',
    'cnpj',
    'pix',
    'ie',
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
];

const source = process.env.CAPIBR_BR_PATH;
if (!source) {
    console.error('Set CAPIBR_BR_PATH to a local clone of github.com/capibr/br.');
    process.exit(1);
}
const brDir = resolve(source);

for (const name of packages) {
    if (!existsSync(join(brDir, 'packages', 'js', name, 'src'))) {
        console.error(`Not found: ${join(brDir, 'packages', 'js', name, 'src')}`);
        process.exit(1);
    }
}

function git(dir, ...args) {
    try {
        return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
    } catch {
        return 'unknown';
    }
}

const lines = [];
for (const name of packages) {
    const from = join(brDir, 'packages', 'js', name, 'src');
    const to = join(vendorDir, name, 'src');
    await rm(to, { recursive: true, force: true });
    await mkdir(dirname(to), { recursive: true });
    await cp(from, to, { recursive: true });
    const pkg = JSON.parse(
        await readFile(join(brDir, 'packages', 'js', name, 'package.json'), 'utf8'),
    );
    lines.push(`| \`${pkg.name}\` | ${pkg.version} | \`packages/js/${name}/src\` |`);
}

// The spec cases of every package that has them, so `npm test` can run the
// tools against the same cases the packages pass (core has none).
const specDir = join(vendorDir, 'spec');
await rm(specDir, { recursive: true, force: true });
await mkdir(specDir, { recursive: true });
const specs = [];
for (const name of packages) {
    const file = join(brDir, 'spec', `${name}.json`);
    if (!existsSync(file)) continue;
    await cp(file, join(specDir, `${name}.json`));
    specs.push(`\`${name}.json\``);
}

await cp(join(brDir, 'LICENSE'), join(vendorDir, 'LICENSE'));

const readme = `# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(\`/ferramentas\`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script \`scripts/sync-libs.mjs\`.

Origem: commit \`${git(brDir, 'rev-parse', 'HEAD')}\` (branch \`${git(brDir, 'rev-parse', '--abbrev-ref', 'HEAD')}\`) de capibr/br.

| Pacote | Versão | Pasta de origem |
| ------ | ------ | --------------- |
${lines.join('\n')}

Os casos do spec (\`spec/\`) também vêm de lá, para o \`npm test\` rodar as ferramentas contra
eles: ${specs.join(', ')}.

Para atualizar:

\`\`\`sh
CAPIBR_BR_PATH=../br npm run sync-libs
\`\`\`
`;
await writeFile(join(vendorDir, 'README.md'), readme);
console.log(
    `Copied ${packages.join(', ')} and ${specs.length} spec files from ${brDir} into vendor/capibr.`,
);
