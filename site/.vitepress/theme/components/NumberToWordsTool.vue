<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { SPELL_MODES, spell, type SpellMode } from '../tools/number-to-words';

// Escreve por extenso um número, um valor em reais ou um ordinal, com as opções que cada função do
// @capibr/number-to-words recebe.
const mode = ref<SpellMode>('currency');
const value = ref('1458,46');
const feminine = ref(false);
const alternateFourteen = ref(false);

const info = computed(() => SPELL_MODES.find((m) => m.value === mode.value)!);
const outcome = computed(() =>
    spell(mode.value, value.value, {
        feminine: feminine.value,
        alternateFourteen: alternateFourteen.value,
    }),
);
const call = computed(() => {
    const options = [];
    if (info.value.feminine && feminine.value) options.push('feminine: true');
    if (info.value.alternateFourteen && alternateFourteen.value) {
        options.push('alternateFourteen: true');
    }
    const extra = options.length ? `, { ${options.join(', ')} }` : '';
    return `${info.value.call}('${value.value.trim()}'${extra})`;
});

function pick(next: SpellMode): void {
    mode.value = next;
    value.value = SPELL_MODES.find((m) => m.value === next)!.examples[0]!;
}
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-row" role="radiogroup" aria-label="O que escrever por extenso">
            <label v-for="option in SPELL_MODES" :key="option.value" class="capi-check">
                <input
                    type="radio"
                    name="number-to-words-mode"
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
                aria-describedby="number-to-words-tool-result"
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
            <label v-if="info.feminine" class="capi-check">
                <input v-model="feminine" type="checkbox" />
                <span>Feminino (duas, duzentas mil, vigésima)</span>
            </label>
            <label v-if="info.alternateFourteen" class="capi-check">
                <input v-model="alternateFourteen" type="checkbox" />
                <span>"quatorze" em vez de "catorze"</span>
            </label>
        </div>

        <div
            id="number-to-words-tool-result"
            class="capi-result"
            :class="outcome.ok || !value.trim() ? 'is-info' : 'is-invalid'"
            aria-live="polite"
        >
            <!-- Campo vazio não é erro: só pede um valor. -->
            <p v-if="!value.trim()" class="capi-verdict">
                Digite um valor
                <span class="capi-reason-text">O texto por extenso aparece aqui.</span>
            </p>
            <template v-else-if="outcome.ok">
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
