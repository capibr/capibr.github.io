// Escreve o llms.txt e o llms-full.txt (https://llmstxt.org) no site construído, ao lado
// de uma cópia em Markdown puro de cada página, para os modelos de linguagem lerem a
// documentação sem interpretar HTML. Roda depois do `vitepress build site`.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = join(root, 'site');
const distDir = join(siteDir, '.vitepress', 'dist');
const siteUrl = 'https://capibr.github.io';

// As páginas na ordem de leitura, agrupadas como na barra lateral. A home e a página das
// ferramentas são interativas, e bibliotecas/[old].md só leva os endereços antigos das bibliotecas
// aos novos, então ficam de fora.
const sections = [
    [
        'Guia',
        [
            'guia/comecar.md',
            'guia/cnpj-alfanumerico.md',
            'guia/pix-copia-e-cola.md',
            'guia/boleto.md',
            'guia/dias-uteis.md',
            'guia/inscricao-estadual.md',
            'guia/migracao.md',
        ],
    ],
    [
        'Bibliotecas',
        [
            'bibliotecas/index.md',
            'bibliotecas/core.md',
            'bibliotecas/cpf.md',
            'bibliotecas/cnpj.md',
            'bibliotecas/ie.md',
            'bibliotecas/pix.md',
            'bibliotecas/cnh.md',
            'bibliotecas/renavam.md',
            'bibliotecas/license-plate.md',
            'bibliotecas/titulo-eleitor.md',
            'bibliotecas/certidao.md',
            'bibliotecas/pis.md',
            'bibliotecas/cns.md',
            'bibliotecas/payment-card.md',
            'bibliotecas/cep.md',
            'bibliotecas/rg.md',
            'bibliotecas/boleto.md',
            'bibliotecas/pix-copia-e-cola.md',
            'bibliotecas/chave-nfe.md',
            'bibliotecas/ncm.md',
            'bibliotecas/cfop.md',
            'bibliotecas/phone.md',
            'bibliotecas/ddd.md',
            'bibliotecas/ibge.md',
            'bibliotecas/holidays.md',
            'bibliotecas/business-days.md',
            'bibliotecas/number-to-words.md',
            'bibliotecas/bank-account.md',
            'bibliotecas/banks.md',
            'bibliotecas/fake-data.md',
        ],
    ],
    ['CLI e Faker', ['bibliotecas/cli.md', 'bibliotecas/faker.md']],
    ['Projeto', ['spec.md', 'sobre.md']],
];
const skipped = new Set(['index.md', 'ferramentas/index.md', 'bibliotecas/[old].md']);

const summary =
    'Capibr: bibliotecas abertas e sem dependências para o que só existe no Brasil (CPF, CNPJ, IE, Pix, boleto, agência e conta, chave de NF-e, CNH, placa, CEP, telefone, bancos, municípios do IBGE, NCM, CFOP, feriados, dias úteis, valores por extenso, dados de teste e mais), com a mesma API em TypeScript (@capibr/<nome> no npm, Node.js 22+), PHP (capibr/<nome> no Packagist, PHP 8.3+), Python (capibr-<nome> no PyPI, Python 3.10+) e Java (io.github.capibr:capibr-<nome> no Maven Central, Java 17+), e casos de teste compartilhados que as quatro linguagens passam. São 29 pacotes: core, cpf, cnpj (com o CNPJ alfanumérico), ie (27 estados), pix, pix-copia-e-cola, boleto, chave-nfe, cnh, renavam, license-plate, titulo-eleitor, rg, certidao, pis, cns, payment-card, cep, phone, ddd, holidays, business-days, number-to-words, bank-account (BB, Santander, Bradesco e Itaú), fake-data, banks (participantes do STR), ibge (UFs e municípios), ncm e cfop, mais a linha de comando @capibr/cli e o plugin do Faker (@capibr/faker e capibr/faker-provider). Tudo em pré-lançamento: o código está pronto e testado, mas a primeira versão ainda não foi publicada nos registros.';

function stripFrontmatter(markdown) {
    return markdown.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
}

// Troca a sintaxe que só o VitePress entende por Markdown puro.
function plain(markdown) {
    return markdown
        .replace(/<style>[\s\S]*?<\/style>\s*/g, '')
        .replace(/<img [^>]*>\s*/g, '')
        .replace(/<LibHeader [^>]*\/>\s*/g, '')
        .replace(/<Badge [^>]*text="([^"]+)"[^>]*\/>/g, '**$1**')
        .replace(/^:::\s*code-group\s*$\n?/gm, '')
        .replace(/^:::\s*(warning|tip|info|danger)\s+(.+)$/gm, '**$2:**')
        .replace(/^:::\s*$\n?/gm, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function titleOf(markdown, file) {
    return (
        markdown
            .match(/^#\s+(.+)$/m)?.[1]
            .replace(/\*\*[^*]+\*\*/g, '')
            .trim() ?? file
    );
}

function firstParagraph(markdown) {
    const body = markdown.replace(/^#\s+.+$/m, '').trim();
    const para = body.split(/\n\s*\n/).find((p) => p.trim() && !/^([|:<#>*-]|```)/.test(p.trim()));
    return para
        ? para
              .replace(/\s+/g, ' ')
              .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
              .trim()
        : '';
}

// Deixa absolutos os links relativos ao site, para funcionarem fora dele.
function absolutize(markdown, file) {
    return markdown.replace(/\]\((?!https?:|#)([^)]+)\)/g, (_, target) => {
        const [path, hash = ''] = target.split('#');
        const resolved = path.startsWith('/')
            ? path.slice(1)
            : posix.join(posix.dirname(file), path);
        const clean = resolved.replace(/\.md$/, '').replace(/^\.\//, '');
        return `](${siteUrl}/${clean}${hash ? `#${hash}` : ''})`;
    });
}

async function listMarkdown(dir) {
    const out = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'public') continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) out.push(...(await listMarkdown(full)));
        else if (entry.name.endsWith('.md')) out.push(relative(siteDir, full).split(sep).join('/'));
    }
    return out;
}

const listed = new Set(sections.flatMap(([, files]) => files));
const unlisted = (await listMarkdown(siteDir)).filter((f) => !listed.has(f) && !skipped.has(f));
if (unlisted.length > 0) {
    throw new Error(`llms.mjs: coloque estas páginas numa seção: ${unlisted.join(', ')}`);
}

const index = ['# Capibr', '', `> ${summary}`, ''];
const full = ['# Capibr', '', `> ${summary}`, ''];

for (const [section, files] of sections) {
    index.push(`## ${section}`, '');
    for (const file of files) {
        const markdown = plain(stripFrontmatter(await readFile(join(siteDir, file), 'utf8')));
        const body = absolutize(markdown, file);
        const url = `${siteUrl}/${file}`;

        index.push(`- [${titleOf(markdown, file)}](${url}): ${firstParagraph(body)}`);
        full.push(body.replace(/^#\s+(.+)$/m, `# $1\n\nFonte: ${url}`), '');

        await mkdir(dirname(join(distDir, file)), { recursive: true });
        await writeFile(join(distDir, file), `${body}\n`);
    }
    index.push('');
}

index.push(
    '## Optional',
    '',
    '- [Ferramentas online](https://capibr.github.io/ferramentas/): validadores e geradores de CPF, CNPJ, chave Pix, Pix copia e cola (com o montador), boleto, chave de NF-e, IE, CNH, RENAVAM, placa, título de eleitor, RG, certidão, PIS, CNS, cartão (números de teste), CEP, telefone e agência e conta, consulta de DDD, feriados do ano, calculadora de dias úteis, valores por extenso e o gerador de pessoas, empresas, veículos e cartões falsos para teste, no navegador',
    '- [Organização no GitHub](https://github.com/capibr): código, issues e discussões',
    '- [Repositório br](https://github.com/capibr/br): os 29 pacotes (core, cpf, cnpj, ie, pix, pix-copia-e-cola, boleto, bank-account, banks, chave-nfe, ncm, cfop, cnh, renavam, license-plate, titulo-eleitor, rg, certidao, pis, cns, payment-card, cep, phone, ddd, ibge, holidays, business-days, number-to-words e fake-data) em TypeScript, PHP, Python e Java, a CLI e o plugin do Faker',
    '- [Spec](https://capibr.github.io/spec): como funcionam os casos de teste compartilhados',
    '',
);

await writeFile(join(distDir, 'llms.txt'), index.join('\n'));
await writeFile(join(distDir, 'llms-full.txt'), `${full.join('\n').trim()}\n`);
console.log(`llms.txt e llms-full.txt escritos com ${listed.size} páginas.`);
