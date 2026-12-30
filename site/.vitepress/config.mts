import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type HeadConfig } from 'vitepress';
import { movedLibraries } from './moved';

const siteUrl = 'https://capibr.github.io';
const org = 'https://github.com/capibr';
const title = 'Capibr';
const description =
    'Bibliotecas abertas e sem dependências para o que só existe no Brasil: validar, formatar e gerar CPF, CNPJ, IE, Pix, boleto, agência e conta, CNH, placa, telefone, CEP e mais, consultar bancos, municípios do IBGE, NCM e CFOP, além de feriados, dias úteis, valores por extenso e dados de teste coerentes, com a mesma API em TypeScript, PHP, Python e Java, além de uma linha de comando e um plugin do Faker.';

const vendor = (path: string): string =>
    fileURLToPath(new URL(`../../vendor/capibr/${path}`, import.meta.url));

// Os links de favicon entram só para os arquivos que existem em public/, para o
// head nunca apontar para um arquivo que falta.
const publicDir = new URL('../public/', import.meta.url);
const hasPublic = (file: string): boolean => existsSync(new URL(file, publicDir));
const icons: HeadConfig[] = [
    [
        'link',
        {
            rel: 'icon',
            type: 'image/svg+xml',
            href: hasPublic('favicon.svg') ? '/favicon.svg' : '/logo.svg',
        },
    ],
    ...(hasPublic('favicon-32.png')
        ? [
              [
                  'link',
                  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
              ] as HeadConfig,
          ]
        : []),
    ...(hasPublic('favicon.ico')
        ? [['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }] as HeadConfig]
        : []),
    ...(hasPublic('apple-touch-icon.png')
        ? [['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }] as HeadConfig]
        : []),
];
// Rótulos de acessibilidade que o tema padrão do VitePress 1.6 deixa fixos em inglês, sem
// opção no themeConfig. O plugin troca o texto no próprio componente na hora do build.
const themeLabels: Record<string, [string, string][]> = {
    'VPNavBarMenu.vue': [['Main Navigation', 'Navegação principal']],
    'VPSidebar.vue': [['Sidebar Navigation', 'Navegação lateral']],
    'VPDocFooter.vue': [['>Pager<', '>Navegação entre páginas<']],
    'VPNavBarHamburger.vue': [['"mobile navigation"', '"Menu de navegação"']],
    'VPNavBarExtra.vue': [['"extra navigation"', '"Mais opções"']],
};

const ogImage = hasPublic('social-preview.png') ? `${siteUrl}/social-preview.png` : null;

export default defineConfig({
    title,
    titleTemplate: ':title | Capibr',
    description,
    base: '/',
    lang: 'pt-BR',
    cleanUrls: true,
    lastUpdated: true,
    sitemap: {
        hostname: `${siteUrl}/`,
        // Os endereços antigos das bibliotecas só redirecionam, então ficam fora do sitemap.
        transformItems: (items) =>
            items.filter(
                (item) =>
                    !Object.keys(movedLibraries).some(
                        (old) => item.url.replace(/\.html$/, '') === `bibliotecas/${old}`,
                    ),
            ),
    },
    head: [
        ...icons,
        ['meta', { name: 'theme-color', content: '#1f9d55' }],
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:site_name', content: title }],
        ['meta', { property: 'og:locale', content: 'pt_BR' }],
        ...(ogImage
            ? ([
                  ['meta', { property: 'og:image', content: ogImage }],
                  ['meta', { property: 'og:image:width', content: '1280' }],
                  ['meta', { property: 'og:image:height', content: '640' }],
                  [
                      'meta',
                      {
                          property: 'og:image:alt',
                          content:
                              'Capi, a capivara do Capibr, e o lema Ferramentas abertas para o que só existe no Brasil',
                      },
                  ],
                  ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
                  ['meta', { name: 'twitter:image', content: ogImage }],
              ] as HeadConfig[])
            : []),
    ],
    // Título, descrição e URL do Open Graph de cada página. Os endereços antigos das bibliotecas
    // (bibliotecas/[old].md) levam ao novo, com a âncora, e apontam para ele como canônico.
    transformHead({ pageData, title: pageTitle, description: pageDescription }) {
        const moved = pageData.params?.name as string | undefined;
        if (moved) {
            const target = `/bibliotecas/${moved}`;
            return [
                ['link', { rel: 'canonical', href: `${siteUrl}${target}` }],
                ['meta', { name: 'robots', content: 'noindex' }],
                ['meta', { 'http-equiv': 'refresh', content: `0; url=${target}` }],
                ['script', {}, `location.replace(${JSON.stringify(target)} + location.hash);`],
            ];
        }
        const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
        const url = `${siteUrl}/${path}`;
        return [
            ['link', { rel: 'canonical', href: url }],
            ['meta', { property: 'og:url', content: url }],
            ['meta', { property: 'og:title', content: pageTitle }],
            ['meta', { property: 'og:description', content: pageDescription }],
            ['meta', { name: 'twitter:title', content: pageTitle }],
            ['meta', { name: 'twitter:description', content: pageDescription }],
        ];
    },
    markdown: {
        codeCopyButtonTitle: 'Copiar o código',
        config(md) {
            // Cada tabela vai numa caixa que rola na horizontal; a tabela em si ocupa a
            // largura toda, para o fundo das linhas chegar até a borda.
            md.renderer.rules.table_open = () =>
                '<div class="capi-table-scroll" tabindex="0">\n<table>\n';
            md.renderer.rules.table_close = () => '</table>\n</div>\n';
            // O rótulo do link de cada título vem em inglês e com o texto cru da linha
            // (um <Badge> ou um {#id}). Aqui ele vira "Link para a seção" com o texto limpo.
            md.core.ruler.push('capi_anchor_label', (state) => {
                for (const token of state.tokens) {
                    if (token.type !== 'inline' || !token.children) continue;
                    const link = token.children.find(
                        (child) =>
                            child.type === 'link_open' &&
                            child.attrGet('class') === 'header-anchor',
                    );
                    if (!link) continue;
                    const text = token.children
                        .filter((child) => child.type === 'text' || child.type === 'code_inline')
                        .map((child) => child.content)
                        .join('')
                        .replace(/\{#[^}]*\}/g, '')
                        .replace(/\u200b/g, '')
                        .trim();
                    link.attrSet('aria-label', `Link para a seção “${text}”`);
                }
            });
        },
    },
    vite: {
        plugins: [
            {
                name: 'capi-theme-labels',
                enforce: 'pre',
                transform(code, id) {
                    const file = Object.keys(themeLabels).find((name) =>
                        id.split('?')[0].endsWith(`/theme-default/components/${name}`),
                    );
                    if (!file) return null;
                    let out = code;
                    for (const [from, to] of themeLabels[file]) out = out.replace(from, to);
                    return out;
                },
            },
        ],
        build: {
            // A tabela da NCM fica num pedaço próprio de cerca de 800 kB (190 kB com gzip), que
            // a página das ferramentas só baixa quando o cartão da NCM aparece.
            chunkSizeWarningLimit: 850,
        },
        resolve: {
            alias: {
                // As ferramentas rodam as bibliotecas a partir do código-fonte (cópias
                // sincronizadas em vendor/capibr), para o site mostrar o que os pacotes
                // devolvem.
                '@capibr/core': vendor('core/src/index.ts'),
                '@capibr/cpf': vendor('cpf/src/index.ts'),
                '@capibr/cnpj': vendor('cnpj/src/index.ts'),
                '@capibr/pix': vendor('pix/src/index.ts'),
                '@capibr/ie': vendor('ie/src/index.ts'),
                '@capibr/cnh': vendor('cnh/src/index.ts'),
                '@capibr/renavam': vendor('renavam/src/index.ts'),
                '@capibr/license-plate': vendor('license-plate/src/index.ts'),
                '@capibr/pis': vendor('pis/src/index.ts'),
                '@capibr/cns': vendor('cns/src/index.ts'),
                '@capibr/titulo-eleitor': vendor('titulo-eleitor/src/index.ts'),
                '@capibr/certidao': vendor('certidao/src/index.ts'),
                '@capibr/payment-card': vendor('payment-card/src/index.ts'),
                '@capibr/cep': vendor('cep/src/index.ts'),
                '@capibr/boleto': vendor('boleto/src/index.ts'),
                '@capibr/pix-copia-e-cola': vendor('pix-copia-e-cola/src/index.ts'),
                '@capibr/chave-nfe': vendor('chave-nfe/src/index.ts'),
                '@capibr/holidays': vendor('holidays/src/index.ts'),
                '@capibr/business-days': vendor('business-days/src/index.ts'),
                '@capibr/number-to-words': vendor('number-to-words/src/index.ts'),
                '@capibr/ddd': vendor('ddd/src/index.ts'),
                '@capibr/phone': vendor('phone/src/index.ts'),
                '@capibr/rg': vendor('rg/src/index.ts'),
                '@capibr/bank-account': vendor('bank-account/src/index.ts'),
                '@capibr/fake-data': vendor('fake-data/src/index.ts'),
                '@capibr/banks': vendor('banks/src/index.ts'),
                '@capibr/ibge': vendor('ibge/src/index.ts'),
                '@capibr/ncm': vendor('ncm/src/index.ts'),
                '@capibr/cfop': vendor('cfop/src/index.ts'),
            },
        },
    },
    themeConfig: {
        logo: { src: '/logo.svg', alt: 'Capi, a capivara do Capibr' },
        nav: [
            { text: 'Guia', link: '/guia/comecar', activeMatch: '^/guia/' },
            { text: 'Bibliotecas', link: '/bibliotecas/', activeMatch: '^/bibliotecas/' },
            { text: 'Ferramentas', link: '/ferramentas/', activeMatch: '^/ferramentas/' },
            { text: 'Spec', link: '/spec' },
            { text: 'Sobre', link: '/sobre' },
        ],
        sidebar: {
            '/guia/': sidebar(),
            '/bibliotecas/': sidebar(),
            '/spec': sidebar(),
        },
        socialLinks: [{ icon: 'github', link: org, ariaLabel: 'Capibr no GitHub' }],
        editLink: {
            pattern: `${org}/capibr.github.io/edit/main/site/:path`,
            text: 'Editar esta página no GitHub',
        },
        search: {
            provider: 'local',
            options: {
                translations: {
                    button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
                    modal: {
                        displayDetails: 'Mostrar detalhes',
                        resetButtonTitle: 'Limpar a busca',
                        backButtonTitle: 'Fechar a busca',
                        noResultsText: 'Nada encontrado para',
                        footer: {
                            selectText: 'abrir',
                            navigateText: 'navegar',
                            closeText: 'fechar',
                        },
                    },
                },
            },
        },
        outline: { label: 'Nesta página', level: [2, 3] },
        docFooter: { prev: 'Página anterior', next: 'Próxima página' },
        lastUpdated: {
            text: 'Atualizado em',
            // forceLocale: a data sai no formato brasileiro, qualquer que seja o idioma do
            // navegador de quem lê.
            formatOptions: { dateStyle: 'short', timeStyle: 'short', forceLocale: true },
        },
        notFound: {
            title: 'Página não encontrada',
            quote: 'A Capi procurou em todo o banhado e não achou esta página.',
            linkLabel: 'Ir para o início',
            linkText: 'Voltar para o início',
        },
        skipToContentLabel: 'Pular para o conteúdo',
        darkModeSwitchLabel: 'Aparência',
        lightModeSwitchTitle: 'Mudar para o tema claro',
        darkModeSwitchTitle: 'Mudar para o tema escuro',
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Voltar ao topo',
        langMenuLabel: 'Idioma',
        externalLinkIcon: true,
        // O rodapé é o theme/components/CapiFooter.vue, com a licença e o copyright,
        // nas páginas sem barra lateral.
    },
});

function sidebar() {
    return [
        {
            text: 'Guia',
            items: [
                { text: 'Começar', link: '/guia/comecar' },
                { text: 'CNPJ alfanumérico', link: '/guia/cnpj-alfanumerico' },
                { text: 'Pix copia e cola', link: '/guia/pix-copia-e-cola' },
                { text: 'Boleto', link: '/guia/boleto' },
                { text: 'Dias úteis', link: '/guia/dias-uteis' },
                { text: 'Inscrição Estadual', link: '/guia/inscricao-estadual' },
                { text: 'Vindo de outra biblioteca', link: '/guia/migracao' },
            ],
        },
        {
            text: 'Bibliotecas',
            items: [
                { text: 'Catálogo', link: '/bibliotecas/' },
                { text: 'core', link: '/bibliotecas/core' },
                { text: 'cpf', link: '/bibliotecas/cpf' },
                { text: 'cnpj', link: '/bibliotecas/cnpj' },
                { text: 'ie', link: '/bibliotecas/ie' },
                { text: 'pix', link: '/bibliotecas/pix' },
                { text: 'pix-copia-e-cola', link: '/bibliotecas/pix-copia-e-cola' },
                { text: 'cnh', link: '/bibliotecas/cnh' },
                { text: 'renavam', link: '/bibliotecas/renavam' },
                { text: 'license-plate', link: '/bibliotecas/license-plate' },
                { text: 'titulo-eleitor', link: '/bibliotecas/titulo-eleitor' },
                { text: 'certidao', link: '/bibliotecas/certidao' },
                { text: 'rg', link: '/bibliotecas/rg' },
                { text: 'pis', link: '/bibliotecas/pis' },
                { text: 'cns', link: '/bibliotecas/cns' },
                { text: 'payment-card', link: '/bibliotecas/payment-card' },
                { text: 'boleto', link: '/bibliotecas/boleto' },
                { text: 'bank-account', link: '/bibliotecas/bank-account' },
                { text: 'banks', link: '/bibliotecas/banks' },
                { text: 'chave-nfe', link: '/bibliotecas/chave-nfe' },
                { text: 'ncm', link: '/bibliotecas/ncm' },
                { text: 'cfop', link: '/bibliotecas/cfop' },
                { text: 'cep', link: '/bibliotecas/cep' },
                { text: 'phone', link: '/bibliotecas/phone' },
                { text: 'ddd', link: '/bibliotecas/ddd' },
                { text: 'ibge', link: '/bibliotecas/ibge' },
                { text: 'holidays', link: '/bibliotecas/holidays' },
                { text: 'business-days', link: '/bibliotecas/business-days' },
                { text: 'number-to-words', link: '/bibliotecas/number-to-words' },
                { text: 'fake-data', link: '/bibliotecas/fake-data' },
            ],
        },
        {
            text: 'CLI e Faker',
            items: [
                { text: 'cli', link: '/bibliotecas/cli' },
                { text: 'faker', link: '/bibliotecas/faker' },
            ],
        },
        {
            text: 'Mais',
            items: [
                { text: 'Ferramentas online', link: '/ferramentas/' },
                { text: 'Casos compartilhados (spec)', link: '/spec' },
                { text: 'Sobre o Capibr', link: '/sobre' },
            ],
        },
    ];
}
