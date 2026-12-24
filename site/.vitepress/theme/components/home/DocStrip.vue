<script setup lang="ts">
import { withBase } from 'vitepress';
import { libraries, upcoming } from '../../data/catalog';

// Só os documentos: o core, a CLI e o Faker ficam de fora da faixa.
const ready = libraries.filter((lib) => lib.name !== 'core' && !lib.tool);
</script>

<template>
    <section class="capi-strip" aria-label="Documentos cobertos">
        <div class="capi-wrap capi-strip-inner" :class="{ 'is-single': upcoming.length === 0 }">
            <div class="capi-strip-group">
                <h2 class="capi-strip-title">Prontos no código</h2>
                <ul class="capi-strip-list">
                    <li v-for="lib in ready" :key="lib.name">
                        <a
                            class="capi-doc-chip is-ready"
                            :href="withBase(lib.link ?? '/bibliotecas/')"
                        >
                            <svg viewBox="0 0 16 16" aria-hidden="true">
                                <path d="M3.5 8.5l3 3 6-7" />
                            </svg>
                            {{ lib.label }}
                        </a>
                    </li>
                </ul>
            </div>
            <div v-if="upcoming.length > 0" class="capi-strip-group">
                <h2 class="capi-strip-title">A caminho</h2>
                <ul class="capi-strip-list">
                    <li v-for="doc in upcoming" :key="doc">
                        <span class="capi-doc-chip is-soon">{{ doc }}</span>
                    </li>
                </ul>
            </div>
        </div>
    </section>
</template>
