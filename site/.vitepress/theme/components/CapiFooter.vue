<script setup lang="ts">
import { withBase } from 'vitepress';
import { useMascot } from '../mascot';

// Rodapé das páginas sem barra lateral (home, ferramentas, sobre e 404). As páginas com barra
// lateral mostram, no lugar dele, o link de edição e as páginas anterior e seguinte.
const mascot = useMascot();

const columns = [
    {
        title: 'Documentação',
        links: [
            { text: 'Começar', href: '/guia/comecar' },
            { text: 'Bibliotecas', href: '/bibliotecas/' },
            { text: 'Ferramentas online', href: '/ferramentas/' },
            { text: 'Casos compartilhados', href: '/spec' },
        ],
    },
    {
        title: 'Projeto',
        links: [
            { text: 'Sobre o Capibr', href: '/sobre' },
            { text: 'Código no GitHub', href: 'https://github.com/capibr' },
            { text: 'Pedir uma biblioteca', href: 'https://github.com/capibr/.github/issues' },
            { text: 'Texto para IAs (llms.txt)', href: '/llms.txt' },
        ],
    },
];

const isExternal = (href: string): boolean => /^https?:/.test(href) || href.endsWith('.txt');
</script>

<template>
    <footer class="capi-footer">
        <div class="capi-wrap capi-footer-grid">
            <div class="capi-footer-brand">
                <img
                    class="capi-footer-mascot"
                    :src="mascot.src"
                    alt=""
                    width="88"
                    height="88"
                    loading="lazy"
                    decoding="async"
                />
                <div>
                    <p class="capi-footer-name">Capibr</p>
                    <p class="capi-footer-line">
                        Ferramentas abertas para o que só existe no Brasil. A Capi cuida da regra
                        chata para você cuidar do seu produto.
                    </p>
                </div>
            </div>
            <nav
                v-for="column in columns"
                :key="column.title"
                class="capi-footer-col"
                :aria-label="column.title"
            >
                <p class="capi-footer-title">{{ column.title }}</p>
                <ul>
                    <li v-for="link in column.links" :key="link.href">
                        <a
                            v-if="isExternal(link.href)"
                            :href="link.href.startsWith('/') ? withBase(link.href) : link.href"
                            target="_blank"
                            rel="noopener"
                            >{{ link.text }}</a
                        >
                        <a v-else :href="withBase(link.href)">{{ link.text }}</a>
                    </li>
                </ul>
            </nav>
        </div>
        <div class="capi-wrap capi-footer-legal">
            <p>Publicado sob a licença MIT.</p>
            <p>Copyright © 2026 Felipe Sauer e colaboradores do Capibr</p>
        </div>
    </footer>
</template>
