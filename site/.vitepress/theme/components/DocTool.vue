<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import GeneratedList from './GeneratedList.vue';
import {
    defaultOptions,
    DOC_TOOLS,
    generateDocs,
    inspectDoc,
    type CheckOptions,
    type DocId,
    type GenerateOptions,
} from '../tools/docs';
import { UF_OPTIONS } from '../tools/ufs';
import { clampCount } from '../tools/shared';

// Um cartão compacto por documento: o validador em cima (campo, exemplos e o resultado como o
// pacote devolve) e o gerador embaixo, com as opções que o generate() do pacote recebe.
const props = defineProps<{ doc: DocId }>();

const tool = DOC_TOOLS[props.doc];
const resultId = `${props.doc}-tool-result`;
const value = ref(tool.examples[0]);
const check = ref<CheckOptions>({ uf: '', cin: false });
const outcome = computed(() => inspectDoc(props.doc, value.value, check.value));

const options = ref<GenerateOptions>(defaultOptions(props.doc));
const count = ref(1);
const items = ref<string[]>([]);
const hint = `Clique em "${tool.generateLabel}" para criar valores válidos.`;

const verdict = computed(() => {
    const word = tool.feminine
        ? outcome.value.valid
            ? 'válida'
            : 'inválida'
        : outcome.value.valid
          ? 'válido'
          : 'inválido';
    return `${tool.label} ${word}`;
});

function run(): void {
    // O campo mostra a quantidade que foi gerada de fato (de 1 a 100).
    count.value = clampCount(count.value);
    items.value = generateDocs(props.doc, count.value, options.value);
}

function useGenerated(): void {
    value.value = generateDocs(props.doc, 1, options.value)[0];
    // Uma CIN gerada é lida como CIN, e um RG gerado, como RG.
    if (tool.check) check.value = { ...check.value, cin: options.value.choice === 'cin' };
}
</script>

<template>
    <div class="capi-tool is-compact">
        <label class="capi-field">
            <span>{{ tool.field }}</span>
            <textarea
                v-if="tool.multiline"
                v-model="value"
                rows="3"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="off"
                :placeholder="tool.placeholder"
                :aria-describedby="resultId"
            ></textarea>
            <input
                v-else
                v-model="value"
                type="text"
                :inputmode="tool.numeric ? 'numeric' : 'text'"
                spellcheck="false"
                autocomplete="off"
                :autocapitalize="tool.numeric ? 'off' : 'characters'"
                :placeholder="tool.placeholder"
                :aria-describedby="resultId"
            />
        </label>

        <div v-if="tool.check" class="capi-row">
            <label class="capi-inline">
                <span>{{ tool.check.ufLabel }}</span>
                <select v-model="check.uf">
                    <option value="">Não informado</option>
                    <option v-for="option in UF_OPTIONS" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <label class="capi-check">
                <input v-model="check.cin" type="checkbox" />
                <span>{{ tool.check.cinLabel }}</span>
            </label>
        </div>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="(example, i) in tool.examples"
                :key="example"
                type="button"
                class="capi-chip"
                :class="{ 'is-label': tool.exampleLabels }"
                :title="tool.exampleLabels ? example : undefined"
                @click="value = example"
            >
                {{ tool.exampleLabels?.[i] ?? example }}
            </button>
            <button type="button" class="capi-button" @click="useGenerated">
                {{ tool.feminine ? 'Gerar uma válida' : 'Gerar um válido' }}
            </button>
        </div>

        <div
            :id="resultId"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ verdict }}
                <span v-if="outcome.reasonText" class="capi-reason-text">
                    {{ outcome.reasonText }}</span
                >
            </p>
            <dl>
                <dt>valid</dt>
                <dd>
                    <code>{{ outcome.valid }}</code>
                </dd>
                <dt>reason</dt>
                <dd>
                    <code>{{ outcome.reason ?? 'null' }}</code>
                </dd>
                <dt>normalized</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.normalized) }}</code>
                </dd>
                <dt>format()</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.formatted) }}</code>
                    <CopyButton
                        v-if="outcome.valid"
                        :text="outcome.formatted"
                        compact
                        label="Copiar o valor formatado"
                    />
                </dd>
                <dt>meta</dt>
                <dd>
                    <code>{{ outcome.meta ? JSON.stringify(outcome.meta) : 'null' }}</code>
                </dd>
                <template v-for="fact in outcome.facts" :key="fact.label">
                    <dt>{{ fact.label }}</dt>
                    <dd>{{ fact.value }}</dd>
                </template>
            </dl>
        </div>

        <div class="capi-tool-gen">
            <p class="capi-tool-gen-title">Gerar para teste</p>
            <div class="capi-row">
                <label v-if="tool.choice" class="capi-inline">
                    <span>{{ tool.choice.label }}</span>
                    <select v-model="options.choice">
                        <option
                            v-for="option in tool.choice.options"
                            :key="option.value"
                            :value="option.value"
                        >
                            {{ option.label }}
                        </option>
                    </select>
                </label>
                <label v-if="tool.maskLabel" class="capi-check">
                    <input v-model="options.formatted" type="checkbox" />
                    <span>{{ tool.maskLabel }}</span>
                </label>
                <label class="capi-inline">
                    <span>Quantidade</span>
                    <input v-model.number="count" type="number" min="1" max="100" />
                </label>
                <button type="button" class="capi-button is-brand" @click="run">
                    {{ tool.generateLabel }}
                </button>
            </div>
            <p
                v-if="tool.generateNote"
                class="capi-tool-gen-note"
                :class="{ 'is-warning': tool.generateWarning }"
            >
                {{ tool.generateNote }}
            </p>
            <GeneratedList :items="items" :hint="hint" />
        </div>
    </div>
</template>
