<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { withBase } from 'vitepress';
import InstallTabs from '../InstallTabs.vue';

// Assíncrono, para as bibliotecas da demonstração não irem no pacote de toda página.
// O servidor ainda o renderiza, e o navegador o hidrata quando ele chega.
const DocDemo = defineAsyncComponent(() => import('./DocDemo.vue'));
</script>

<template>
    <section class="capi-hero" aria-labelledby="capi-hero-title">
        <div class="capi-hero-pattern" aria-hidden="true" />
        <div class="capi-wrap capi-hero-grid">
            <div class="capi-hero-copy">
                <a class="capi-pill" :href="withBase('/bibliotecas/cnpj')">
                    <span class="capi-pill-tag">Novo</span>
                    Pronto para o CNPJ alfanumérico
                </a>
                <h1 id="capi-hero-title" class="capi-hero-title">
                    Documento brasileiro, validado de primeira.
                </h1>
                <p class="capi-hero-lede">
                    Bibliotecas abertas e sem dependências para CPF, CNPJ, IE, Pix e o que mais só
                    existe no Brasil. A mesma API em TypeScript, PHP, Python e Java, com os mesmos
                    casos de teste nas quatro.
                </p>
                <InstallTabs
                    pkg="cpf"
                    :managers="['npm', 'pnpm', 'yarn', 'bun', 'composer', 'pip', 'gradle']"
                />
                <div class="capi-hero-actions">
                    <a class="capi-btn is-brand" :href="withBase('/guia/comecar')">Começar</a>
                    <a class="capi-btn" :href="withBase('/bibliotecas/')">Ver as bibliotecas</a>
                    <a
                        class="capi-btn is-ghost"
                        href="https://github.com/capibr"
                        target="_blank"
                        rel="noopener"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true" class="capi-btn-icon">
                            <path
                                d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"
                            />
                        </svg>
                        GitHub
                    </a>
                </div>
            </div>
            <DocDemo />
        </div>
    </section>
</template>
