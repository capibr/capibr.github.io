<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import type { PixKeyType } from '@capibr/pix';
import { generatePixKey, inspectPix, PIX_KEY_TYPES } from '../tools/pix';

const examples = [
    'pix@bcb.gov.br',
    '+5511987654321',
    '550e8400-e29b-41d4-a716-446655440000',
    '52998224725',
    '84773274000103',
    '529.982.247-25',
    '52998224724',
];
// Começa no mesmo valor do código de exemplo logo abaixo da ferramenta.
const value = ref(examples[1]);
const type = ref<PixKeyType>('evp');

const outcome = computed(() => inspectPix(value.value));

function useGenerated(): void {
    value.value = generatePixKey(type.value);
}
</script>

<template>
    <div class="capi-tool">
        <label class="capi-field">
            <span>Chave Pix</span>
            <input
                v-model="value"
                type="text"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="off"
                placeholder="CPF, CNPJ, e-mail, +5511... ou chave aleatória"
                aria-describedby="pix-validator-result"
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
        </div>

        <div class="capi-row">
            <label class="capi-inline">
                <span>Tipo</span>
                <select v-model="type">
                    <option v-for="option in PIX_KEY_TYPES" :key="option.type" :value="option.type">
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <button type="button" class="capi-button" @click="useGenerated">
                Gerar uma válida
            </button>
        </div>

        <div
            id="pix-validator-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ outcome.valid ? `Chave válida: ${outcome.keyTypeLabel}` : 'Chave inválida' }}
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
                    <CopyButton
                        v-if="outcome.valid"
                        :text="outcome.normalized"
                        compact
                        label="Copiar a chave normalizada"
                    />
                </dd>
                <dt>meta</dt>
                <dd>
                    <code>{{ outcome.meta ? JSON.stringify(outcome.meta) : 'null' }}</code>
                </dd>
                <template v-if="outcome.keyType">
                    <dt>tipo da chave</dt>
                    <dd>{{ outcome.keyTypeLabel }}</dd>
                </template>
            </dl>
        </div>
    </div>
</template>
