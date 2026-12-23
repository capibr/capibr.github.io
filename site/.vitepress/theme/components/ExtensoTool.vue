<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { EXTENSO_MODES, spell, type ExtensoMode } from '../tools/extenso';

// Escreve por extenso um número, um valor em reais ou um ordinal, com as opções que cada função do
// @capibr/extenso recebe.
const mode = ref<ExtensoMode>('moeda');
const value = ref('1458,46');
const feminino = ref(false);
const quatorze = ref(false);

const info = computed(() => EXTENSO_MODES.find((m) => m.value === mode.value)!);
const outcome = computed(() =>
    spell(mode.value, value.value, { feminino: feminino.value, quatorze: quatorze.value }),
);
const call = computed(() => {
    const options = [];
    if (info.value.feminino && feminino.value) options.push('feminino: true');
    if (info.value.quatorze && quatorze.value) options.push('quatorze: true');
    const extra = options.length ? `, { ${options.join(', ')} }` : '';
    return `${info.value.call}('${value.value.trim()}'${extra})`;
});

function pick(next: ExtensoMode): void {
    mode.value = next;
    value.value = EXTENSO_MODES.find((m) => m.value === next)!.examples[0]!;
}
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-row" role="radiogroup" aria-label="O que escrever por extenso">
            <label v-for="option in EXTENSO_MODES" :key="option.value" class="capi-check">
                <input
                    type="radio"
                    name="extenso-mode"
                    :value="option.value"
                    :checked="mode === option.value"
                    @change="pick(option.value)"
                />
                <span>{{ option.label }}</span>
            </label>
        </div>

        <label class="capi-field">
            <span>{{ info.label }}</span>
            <input
                v-model="value"
                type="text"
                inputmode="decimal"
                spellcheck="false"
                autocomplete="off"
                :placeholder="info.placeholder"
                aria-describedby="extenso-tool-result"
            />
        </label>
        <p class="capi-hint">{{ info.hint }}</p>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="example in info.examples"
                :key="example"
                type="button"
                class="capi-chip"
                @click="value = example"
            >
                {{ example }}
            </button>
        </div>

        <div class="capi-row">
            <label v-if="info.feminino" class="capi-check">
                <input v-model="feminino" type="checkbox" />
                <span>Feminino (duas, duzentas mil, vigésima)</span>
            </label>
            <label v-if="info.quatorze" class="capi-check">
                <input v-model="quatorze" type="checkbox" />
                <span>"quatorze" em vez de "catorze"</span>
            </label>
        </div>

        <div
            id="extenso-tool-result"
            class="capi-result"
            :class="outcome.ok ? 'is-info' : 'is-invalid'"
            aria-live="polite"
        >
            <template v-if="outcome.ok">
                <p class="capi-big">
                    {{ outcome.text }}
                    <CopyButton :text="outcome.text" compact label="Copiar o texto" />
                </p>
                <dl>
                    <dt>chamada</dt>
                    <dd>
                        <code>{{ call }}</code>
                    </dd>
                </dl>
            </template>
            <p v-else class="capi-verdict">
                Não deu para escrever
                <span class="capi-reason-text">{{ outcome.error }}</span>
            </p>
        </div>
    </div>
</template>
