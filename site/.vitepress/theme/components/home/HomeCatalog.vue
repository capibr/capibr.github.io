<script setup lang="ts">
import { withBase } from 'vitepress';
import { allLanguages, languageLabel, libraries, statusLabel, upcoming } from '../../data/catalog';
</script>

<template>
    <section class="capi-section" aria-labelledby="capi-catalog-title">
        <div class="capi-wrap">
            <header class="capi-section-head">
                <h2 id="capi-catalog-title" class="capi-section-title">O que já está pronto</h2>
                <p class="capi-section-lede">
                    O código destes pacotes está pronto e testado no
                    <a href="https://github.com/capibr/br" target="_blank" rel="noopener"
                        >repositório br</a
                    >, em TypeScript, PHP, Python e Java. A primeira versão ainda não saiu no npm,
                    no Packagist, no PyPI nem no Maven Central; enquanto isso, as ferramentas do
                    site rodam este mesmo código.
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
                            <span
                                v-for="language in lib.languages ?? allLanguages"
                                :key="language"
                                :title="languageLabel[language]"
                                >{{ language === 'ts' ? 'TS' : languageLabel[language] }}</span
                            >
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
                <li v-if="upcoming.length > 0">
                    <a class="capi-lib-card is-more" :href="withBase('/bibliotecas/')">
                        <span class="capi-lib-name">Mais {{ upcoming.length }} a caminho</span>
                        <span class="capi-status is-soon">{{ statusLabel.soon }}</span>
                        <span class="capi-lib-summary">
                            {{ upcoming.join(', ') }}. Veja o roteiro completo no catálogo.
                        </span>
                    </a>
                </li>
            </ul>
        </div>
    </section>
</template>
