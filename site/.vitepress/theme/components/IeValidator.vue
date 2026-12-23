<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { describeRule, generateIes, IE_STATES, ieState, inspectIe } from '../tools/ie';

// Cada exemplo também escolhe o estado.
const examples: { value: string; uf: string }[] = [
    { value: '343.173.196.450', uf: 'SP' },
    { value: '343.173.196.451', uf: 'SP' },
    { value: 'P-01100424.3/002', uf: 'SP' },
    { value: '0013000001-9', uf: 'MT' },
    { value: '123456-63', uf: 'BA' },
    { value: '224/3658792', uf: 'RS' },
    { value: '18.1.001.0000004-9', uf: 'PE' },
];
const value = ref(examples[0].value);
const uf = ref(examples[0].uf);

const state = computed(() => ieState(uf.value));
const outcome = computed(() => inspectIe(value.value, uf.value));

function useExample(example: { value: string; uf: string }): void {
    value.value = example.value;
    uf.value = example.uf;
}

function useGenerated(): void {
    value.value = generateIes(1, uf.value)[0];
}
</script>

<template>
    <div class="capi-tool">
        <div class="capi-row">
            <label class="capi-inline">
                <span>Estado</span>
                <select v-model="uf" aria-label="Estado (UF)">
                    <option v-for="option in IE_STATES" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <span v-if="state" class="capi-hint">Regra: {{ describeRule(state) }}.</span>
        </div>

        <label class="capi-field">
            <span>Inscrição Estadual</span>
            <input
                v-model="value"
                type="text"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="characters"
                :placeholder="state?.example"
                aria-describedby="ie-validator-result"
            />
        </label>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="example in examples"
                :key="`${example.uf}-${example.value}`"
                type="button"
                class="capi-chip"
                @click="useExample(example)"
            >
                {{ example.uf }} {{ example.value }}
            </button>
            <button
                v-if="state"
                type="button"
                class="capi-chip"
                @click="useExample({ value: state.example, uf: state.uf })"
            >
                {{ state.uf }} {{ state.example }}
            </button>
            <button type="button" class="capi-button" @click="useGenerated">
                Gerar uma válida
            </button>
        </div>

        <div
            id="ie-validator-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ outcome.valid ? `IE válida em ${uf}` : `IE inválida em ${uf}` }}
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
            </dl>
        </div>
    </div>
</template>
