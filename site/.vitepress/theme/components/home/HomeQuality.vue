<script setup lang="ts">
import { withBase } from 'vitepress';
import { gates, specCases, totalSpecCases } from '../../data/quality';

// Em ordem decrescente, mesmo que alguém edite a lista fora de ordem.
const bars = [...specCases].sort((a, b) => b.cases - a.cases);
const max = Math.max(...bars.map((item) => item.cases));
</script>

<template>
    <section class="capi-section capi-quality" aria-labelledby="capi-quality-title">
        <div class="capi-wrap capi-quality-grid">
            <div>
                <header class="capi-section-head is-left">
                    <h2 id="capi-quality-title" class="capi-section-title">
                        Como a gente sabe que funciona
                    </h2>
                    <p class="capi-section-lede">
                        Validação de documento errada vira cadastro barrado, nota recusada e cliente
                        bravo. Por isso cada pull request passa por estas barreiras no CI, nas
                        quatro linguagens.
                    </p>
                </header>
                <dl class="capi-gates">
                    <div v-for="gate in gates" :key="gate.label" class="capi-gate">
                        <dt>
                            <span class="capi-gate-value">{{ gate.value }}</span>
                            <span class="capi-gate-label">{{ gate.label }}</span>
                        </dt>
                        <dd>{{ gate.detail }}</dd>
                    </div>
                </dl>
            </div>

            <figure class="capi-spec-card">
                <figcaption>
                    <span class="capi-spec-card-title">Casos no spec, por documento</span>
                    <span class="capi-spec-card-note">
                        {{ totalSpecCases }} casos que TypeScript, PHP, Python e Java precisam
                        responder igual
                    </span>
                </figcaption>
                <ul class="capi-bars">
                    <li v-for="item in bars" :key="item.doc">
                        <a :href="withBase(item.link)" class="capi-bar-row">
                            <span class="capi-bar-doc">{{ item.doc }}</span>
                            <span class="capi-bar-track" aria-hidden="true">
                                <span
                                    class="capi-bar-fill"
                                    :style="{ width: `${(item.cases / max) * 100}%` }"
                                />
                            </span>
                            <span class="capi-bar-value">{{ item.cases }}</span>
                        </a>
                    </li>
                </ul>
                <p class="capi-spec-card-foot">
                    A IE soma os casos gerais e os de cada um dos 27 estados; o Pix copia e cola
                    soma os de <code>build()</code>; o DDD, os de cada estado; e o gerador, as
                    sequências de <code>withSeed()</code> e as opções recusadas.
                    <a :href="withBase('/spec')">Como o spec funciona</a>
                </p>
            </figure>
        </div>
    </section>
</template>
