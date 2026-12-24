// Copia o código-fonte TypeScript dos pacotes Capibr que o site roda no navegador (as ferramentas
// de /ferramentas) e os casos do spec deles (para o npm test) para vendor/capibr/, a partir de um
// clone local de github.com/capibr/br. As cópias ficam no repositório, para o site ser construído
// no CI sem aquele repositório.
//
// Uso: CAPIBR_BR_PATH=/caminho/para/br node scripts/sync-libs.mjs
//
// CAPIBR_BR_PATH aceita mais de um clone, separados por ':' (';' no Windows), para trazer um
// pacote que ainda está num branch próprio: cada pacote vem do primeiro clone da lista que o tem.
// Ponha primeiro o clone do branch principal.
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vendorDir = join(root, 'vendor', 'capibr');

// Pacotes copiados, na ordem das dependências (pix usa cpf e cnpj; pix-copia-e-cola usa pix;
// chave-nfe usa cpf e cnpj; rg usa cpf; business-days usa holidays; phone usa ddd; holidays e
// number-to-words não usam nada; fake-data usa o core e quinze pacotes de documento; banks, ncm e
// cfop não usam nada; ibge usa o core). Cada item é packages/js/<nome>/src.
const packages = [
    'core',
    'cpf',
    'cnpj',
    'pix',
    'ie',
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
];

const source = process.env.CAPIBR_BR_PATH;
if (!source) {
    console.error('Defina CAPIBR_BR_PATH com o caminho de um clone local de github.com/capibr/br.');
    process.exit(1);
}
const brDirs = source
    .split(delimiter)
    .filter((dir) => dir !== '')
    .map((dir) => resolve(dir));
const brDir = brDirs[0];

/** O primeiro clone da lista que tem o pacote. */
const origin = {};
for (const name of packages) {
    origin[name] = brDirs.find((dir) => existsSync(join(dir, 'packages', 'js', name, 'src')));
    if (!origin[name]) {
        console.error(`Não encontrado em nenhum clone: packages/js/${name}/src`);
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
    const from = join(origin[name], 'packages', 'js', name, 'src');
    const to = join(vendorDir, name, 'src');
    await rm(to, { recursive: true, force: true });
    await mkdir(dirname(to), { recursive: true });
    await cp(from, to, { recursive: true });
    const pkg = JSON.parse(
        await readFile(join(origin[name], 'packages', 'js', name, 'package.json'), 'utf8'),
    );
    const branch = git(origin[name], 'rev-parse', '--abbrev-ref', 'HEAD');
    lines.push(
        `| \`${pkg.name}\` | ${pkg.version} | \`packages/js/${name}/src\` | \`${branch}\` |`,
    );
}

// Os casos do spec de cada pacote que os tem, para o `npm test` rodar as ferramentas contra os
// mesmos casos que os pacotes passam (o core não tem).
const specDir = join(vendorDir, 'spec');
await rm(specDir, { recursive: true, force: true });
await mkdir(specDir, { recursive: true });
const specs = [];
for (const name of packages) {
    const file = join(origin[name], 'spec', `${name}.json`);
    if (!existsSync(file)) continue;
    await cp(file, join(specDir, `${name}.json`));
    specs.push(`\`${name}.json\``);
}

await cp(join(brDir, 'LICENSE'), join(vendorDir, 'LICENSE'));

// Os clones de onde veio algum pacote, com o commit e o branch de cada um.
const sources = brDirs
    .filter((dir) => packages.some((name) => origin[name] === dir))
    .map(
        (dir) =>
            `- branch \`${git(dir, 'rev-parse', '--abbrev-ref', 'HEAD')}\`, commit \`${git(dir, 'rev-parse', 'HEAD')}\``,
    );

const readme = `# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(\`/ferramentas\`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script \`scripts/sync-libs.mjs\`.

Origem, em capibr/br:

${sources.join('\n')}

| Pacote | Versão | Pasta de origem | Branch |
| ------ | ------ | --------------- | ------ |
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
    `Copiados ${packages.join(', ')} e ${specs.length} arquivos do spec de ${brDirs.join(', ')} para vendor/capibr.`,
);
