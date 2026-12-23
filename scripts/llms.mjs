// Writes llms.txt and llms-full.txt (https://llmstxt.org) into the built site,
// next to a plain Markdown copy of every page, so language models can read the
// docs without parsing HTML. Runs after `vitepress build site`.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = join(root, 'site');
const distDir = join(siteDir, '.vitepress', 'dist');
const siteUrl = 'https://capibr.github.io';

// Pages in reading order, grouped as in the sidebar. The home page and the
// tools page are interactive, so they are left out.
const sections = [
    ['Guia', ['guia/comecar.md']],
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
            'bibliotecas/placa.md',
            'bibliotecas/titulo-eleitor.md',
            'bibliotecas/certidao.md',
            'bibliotecas/pis.md',
            'bibliotecas/cns.md',
            'bibliotecas/cartao.md',
            'bibliotecas/cep.md',
            'bibliotecas/rg.md',
            'bibliotecas/boleto.md',
            'bibliotecas/pix-copia-e-cola.md',
            'bibliotecas/chave-nfe.md',
            'bibliotecas/telefone.md',
            'bibliotecas/ddd.md',
            'bibliotecas/feriados.md',
            'bibliotecas/dias-uteis.md',
            'bibliotecas/extenso.md',
            'bibliotecas/conta-bancaria.md',
            'bibliotecas/gerador.md',
        ],
    ],
    ['Projeto', ['spec.md', 'sobre.md']],
];
const skipped = new Set(['index.md', 'ferramentas/index.md']);

const summary =
    'Capibr: bibliotecas abertas e sem dependências para o que só existe no Brasil (CPF, CNPJ, IE, PIX, boleto, agência e conta, chave de NF-e, CNH, placa, CEP, telefone, feriados, dias úteis, valores por extenso, dados de teste e mais), com a mesma API em TypeScript (@capibr/<nome> no npm, Node.js 22+) e PHP (capibr/<nome> no Packagist, PHP 8.3+), e em Python (capibr-<nome> no PyPI, Python 3.10+) para core, cpf e cnpj, e casos de teste compartilhados no repositório capibr/spec. Hoje: @capibr/core, @capibr/cpf, @capibr/cnpj (com o CNPJ alfanumérico), @capibr/ie (27 estados), @capibr/pix, @capibr/pix-copia-e-cola, @capibr/boleto, @capibr/chave-nfe, @capibr/cnh, @capibr/renavam, @capibr/placa, @capibr/titulo-eleitor, @capibr/rg, @capibr/certidao, @capibr/pis, @capibr/cns, @capibr/cartao, @capibr/cep, @capibr/telefone, @capibr/ddd, @capibr/feriados, @capibr/dias-uteis, @capibr/extenso, @capibr/conta-bancaria (BB, Santander, Bradesco e Itaú) e @capibr/gerador em pré-lançamento, e capibr-core, capibr-cpf e capibr-cnpj em Python também em pré-lançamento; @safeaccess/identum publicada com 13 documentos.';

function stripFrontmatter(markdown) {
    return markdown.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
}

// Turns the VitePress-only syntax into plain Markdown.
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

// Make site-relative links absolute so they work outside the site.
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
    throw new Error(`llms.mjs: add these pages to a section: ${unlisted.join(', ')}`);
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
    '- [Ferramentas online](https://capibr.github.io/ferramentas/): validadores e geradores de CPF, CNPJ, chave PIX, Pix copia e cola (com o montador), boleto, chave de NF-e, IE, CNH, RENAVAM, placa, título de eleitor, RG, certidão, PIS, CNS, cartão (números de teste), CEP, telefone e agência e conta, consulta de DDD, feriados do ano, calculadora de dias úteis, valores por extenso e o gerador de pessoas, empresas, veículos e cartões falsos para teste, no navegador',
    '- [Organização no GitHub](https://github.com/capibr): código, issues e discussões',
    '- [Repositório br](https://github.com/capibr/br): os 25 pacotes @capibr (core, cpf, cnpj, ie, pix, pix-copia-e-cola, boleto, conta-bancaria, chave-nfe, cnh, renavam, placa, titulo-eleitor, rg, certidao, pis, cns, cartao, cep, telefone, ddd, feriados, dias-uteis, extenso e gerador) em TypeScript e PHP, e core, cpf e cnpj em Python',
    '- [Spec](https://github.com/capibr/spec): os casos de teste compartilhados',
    '- [Safe Access Identum](https://capibr.github.io/safeaccess-identum/llms.txt): llms.txt da identum, com 13 documentos',
    '',
);

await writeFile(join(distDir, 'llms.txt'), index.join('\n'));
await writeFile(join(distDir, 'llms-full.txt'), `${full.join('\n').trim()}\n`);
console.log(`llms.txt and llms-full.txt written with ${listed.size} pages.`);
