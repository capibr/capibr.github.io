import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type HeadConfig } from 'vitepress';

const siteUrl = 'https://capibr.github.io';
const org = 'https://github.com/capibr';
const title = 'Capibr';
const description =
    'Bibliotecas abertas e sem dependências para o que só existe no Brasil: validar, formatar e gerar CPF, CNPJ, IE, PIX, CNH, placa, CEP, cartão e mais, com a mesma API em TypeScript e PHP.';

const vendor = (path: string): string =>
    fileURLToPath(new URL(`../../vendor/capibr/${path}`, import.meta.url));

// Favicon links are added only for the files that exist in public/, so the
// head never points at a missing asset.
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
const ogImage = hasPublic('social-preview.png') ? `${siteUrl}/social-preview.png` : null;

export default defineConfig({
    title,
    titleTemplate: ':title | Capibr',
    description,
    base: '/',
    lang: 'pt-BR',
    cleanUrls: true,
    lastUpdated: true,
    sitemap: { hostname: `${siteUrl}/` },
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
    // Per-page Open Graph title, description and URL.
    transformHead({ pageData, title: pageTitle, description: pageDescription }) {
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
    vite: {
        resolve: {
            alias: {
                // The tools run the libraries from source (synced copies in
                // vendor/capibr), so the site shows what the packages return.
                '@capibr/core': vendor('core/src/index.ts'),
                '@capibr/cpf': vendor('cpf/src/index.ts'),
                '@capibr/cnpj': vendor('cnpj/src/index.ts'),
                '@capibr/pix': vendor('pix/src/index.ts'),
                '@capibr/ie': vendor('ie/src/index.ts'),
                '@capibr/cnh': vendor('cnh/src/index.ts'),
                '@capibr/renavam': vendor('renavam/src/index.ts'),
                '@capibr/placa': vendor('placa/src/index.ts'),
                '@capibr/pis': vendor('pis/src/index.ts'),
                '@capibr/cns': vendor('cns/src/index.ts'),
                '@capibr/titulo-eleitor': vendor('titulo-eleitor/src/index.ts'),
                '@capibr/certidao': vendor('certidao/src/index.ts'),
                '@capibr/cartao': vendor('cartao/src/index.ts'),
                '@capibr/cep': vendor('cep/src/index.ts'),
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
            formatOptions: { dateStyle: 'short', timeStyle: 'short' },
        },
        notFound: {
            title: 'Página não encontrada',
            quote: 'A Capi procurou em todo o banhado e não achou esta página.',
            linkLabel: 'Ir para o início',
            linkText: 'Voltar para o início',
        },
        darkModeSwitchLabel: 'Aparência',
        lightModeSwitchTitle: 'Mudar para o tema claro',
        darkModeSwitchTitle: 'Mudar para o tema escuro',
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Voltar ao topo',
        langMenuLabel: 'Idioma',
        externalLinkIcon: true,
        // The footer is theme/components/CapiFooter.vue, with the license and
        // the copyright, on the pages without a sidebar.
    },
});

function sidebar() {
    return [
        {
            text: 'Guia',
            items: [{ text: 'Começar', link: '/guia/comecar' }],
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
                { text: 'cnh', link: '/bibliotecas/cnh' },
                { text: 'renavam', link: '/bibliotecas/renavam' },
                { text: 'placa', link: '/bibliotecas/placa' },
                { text: 'titulo-eleitor', link: '/bibliotecas/titulo-eleitor' },
                { text: 'certidao', link: '/bibliotecas/certidao' },
                { text: 'pis', link: '/bibliotecas/pis' },
                { text: 'cns', link: '/bibliotecas/cns' },
                { text: 'cartao', link: '/bibliotecas/cartao' },
                { text: 'cep', link: '/bibliotecas/cep' },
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
