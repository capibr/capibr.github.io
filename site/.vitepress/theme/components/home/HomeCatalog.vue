<script setup lang="ts">
import { withBase } from 'vitepress';
import { libraries, statusLabel, upcoming } from '../../data/catalog';
</script>

<template>
    <section class="capi-section" aria-labelledby="capi-catalog-title">
        <div class="capi-wrap">
            <header class="capi-section-head">
                <h2 id="capi-catalog-title" class="capi-section-title">O que já dá para usar</h2>
                <p class="capi-section-lede">
                    O código destes pacotes está pronto e testado no
                    <a href="https://github.com/capibr/br" target="_blank" rel="noopener"
                        >repositório br</a
                    >, em TypeScript e PHP, e o core, o CPF e o CNPJ também em Python. A primeira
                    versão sai em breve no npm, no Packagist e no PyPI; enquanto isso, as
                    ferramentas do site rodam este mesmo código.
                </p>
            </header>

            <ul class="capi-catalog">
                <li v-for="lib in libraries" :key="lib.name">
                    <a class="capi-lib-card" :href="withBase(lib.link ?? '/bibliotecas/')">
                        <span class="capi-lib-name">
                            <span class="capi-lib-scope">@capibr/</span>{{ lib.name }}
                        </span>
                        <span class="capi-status" :class="`is-${lib.status}`">
                            {{ statusLabel[lib.status] }}
                        </span>
                        <span class="capi-lib-summary">{{ lib.summary }}</span>
                        <span class="capi-lib-langs" aria-label="Linguagens">
                            <span>TypeScript</span>
                            <span>PHP</span>
                            <span v-if="lib.python" class="is-new">Python</span>
                        </span>
                    </a>
                </li>
                <li>
                    <a
                        class="capi-lib-card"
                        href="https://capibr.github.io/safeaccess-identum/"
                        target="_blank"
                        rel="noopener"
                    >
                        <span class="capi-lib-name">
                            <span class="capi-lib-scope">@safeaccess/</span>identum
                        </span>
                        <span class="capi-status is-published">{{ statusLabel.published }}</span>
                        <span class="capi-lib-summary">
                            13 documentos num pacote só, já no npm e no Packagist. Foi dividida nos
                            pacotes Capibr acima.
                        </span>
                    </a>
                </li>
                <li>
                    <a class="capi-lib-card is-more" :href="withBase('/bibliotecas/')">
                        <span class="capi-lib-name">Mais {{ upcoming.length }} a caminho</span>
                        <span class="capi-status is-soon">{{ statusLabel.soon }}</span>
                        <span class="capi-lib-summary">
                            Bancos, NCM e CFOP, e o Python dos outros pacotes. Veja o roteiro
                            completo no catálogo.
                        </span>
                    </a>
                </li>
            </ul>
        </div>
    </section>
</template>
