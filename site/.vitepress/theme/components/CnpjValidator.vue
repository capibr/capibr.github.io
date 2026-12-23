<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { generateCnpjs, inspectCnpj } from '../tools/cnpj';

const examples = [
    '84.773.274/0001-03',
    '12.ABC.345/01DE-35',
    '84.773.274/0001-04',
    '00.000.000/0000-00',
    'A00000000000AA',
];
// Começa no mesmo valor do código de exemplo logo abaixo da ferramenta.
const value = ref(examples[1]);

const outcome = computed(() => inspectCnpj(value.value));

function useGenerated(alphanumeric: boolean): void {
    value.value = generateCnpjs(1, true, alphanumeric)[0];
}
</script>

<template>
    <div class="capi-tool">
        <label class="capi-field">
            <span>CNPJ</span>
            <input
                v-model="value"
                type="text"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="characters"
                placeholder="00.000.000/0000-00"
                aria-describedby="cnpj-validator-result"
            />
        </label>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="example in examples"
                :key="example"
                type="button"
                class="capi-chip"
                @click="value = example"
            >
                {{ example }}
            </button>
            <button type="button" class="capi-button" @click="useGenerated(false)">
                Gerar um válido
            </button>
            <button type="button" class="capi-button" @click="useGenerated(true)">
                Gerar um alfanumérico
            </button>
        </div>

        <div
            id="cnpj-validator-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ outcome.valid ? 'CNPJ válido' : 'CNPJ inválido' }}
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
                <template v-if="outcome.valid">
                    <dt>estabelecimento</dt>
                    <dd>{{ outcome.isHeadOffice ? 'Matriz (ordem 0001)' : 'Filial' }}</dd>
                    <dt>formato</dt>
                    <dd>{{ outcome.isAlphanumeric ? 'Alfanumérico' : 'Numérico' }}</dd>
                </template>
            </dl>
        </div>
    </div>
</template>
