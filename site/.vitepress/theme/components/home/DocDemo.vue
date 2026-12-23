<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { inspectDocument } from '../../tools/detect';
import { useMascot } from '../../mascot';

// A demonstração ao vivo do hero: digite um CPF ou um CNPJ e a biblioteca copiada em vendor
// responde a cada tecla. O veredito cai como um carimbo, e a Capi pula quando o documento é válido.
const examples = [
    { label: 'CPF válido', value: '529.982.247-25' },
    { label: 'CNPJ alfanumérico', value: '12.ABC.345/01DE-35' },
    { label: 'Dígito errado', value: '529.982.247-24' },
    { label: 'Sequência reservada', value: '111.111.111-11' },
];

const value = ref(examples[0].value);
const result = computed(() => inspectDocument(value.value));
const mascot = useMascot();
const id = useId();

// Muda só quando o veredito muda, para o carimbo animar uma vez por mudança e não a cada tecla.
const stampKey = computed(() =>
    result.value.empty ? 'empty' : `${result.value.kind}-${result.value.valid}`,
);
</script>

<template>
    <div class="capi-demo" :class="{ 'is-valid': result.valid && !result.empty }">
        <img
            :key="`m-${stampKey}`"
            class="capi-demo-mascot"
            :src="mascot.src"
            alt=""
            width="128"
            height="128"
            decoding="async"
        />
        <div class="capi-demo-card">
            <div class="capi-demo-head">
                <p class="capi-demo-title">Teste agora</p>
                <p class="capi-demo-sub">Cole um CPF ou um CNPJ, com ou sem máscara.</p>
            </div>

            <label class="capi-demo-field" :for="`${id}-input`">
                <span class="capi-sr">CPF ou CNPJ</span>
                <input
                    :id="`${id}-input`"
                    v-model="value"
                    type="text"
                    spellcheck="false"
                    autocomplete="off"
                    autocapitalize="characters"
                    placeholder="000.000.000-00"
                    :aria-describedby="`${id}-verdict`"
                />
                <span class="capi-demo-kind" aria-hidden="true">{{
                    result.kind.toUpperCase()
                }}</span>
            </label>

            <div :id="`${id}-verdict`" class="capi-demo-result" aria-live="polite">
                <template v-if="result.empty">
                    <p class="capi-demo-empty">Digite um número para ver o resultado.</p>
                </template>
                <template v-else>
                    <div
                        :key="stampKey"
                        class="capi-stamp"
                        :class="result.valid ? 'is-valid' : 'is-invalid'"
                    >
                        {{ result.valid ? 'Válido' : 'Inválido' }}
                        <span class="capi-sr">: {{ result.kind.toUpperCase() }}</span>
                    </div>
                    <dl class="capi-demo-facts">
                        <div>
                            <dt>format()</dt>
                            <dd>
                                <code>{{ result.formatted }}</code>
                            </dd>
                        </div>
                        <div v-if="!result.valid">
                            <dt>reason</dt>
                            <dd>
                                <code>{{ result.reason }}</code>
                                <span class="capi-demo-why">{{ result.reasonText }}</span>
                            </dd>
                        </div>
                        <div v-for="fact in result.facts" :key="fact.label">
                            <dt>{{ fact.label }}</dt>
                            <dd>{{ fact.value }}</dd>
                        </div>
                    </dl>
                </template>
            </div>

            <div class="capi-demo-examples">
                <span class="capi-demo-examples-label">Experimente:</span>
                <button
                    v-for="example in examples"
                    :key="example.value"
                    type="button"
                    :aria-pressed="value === example.value"
                    @click="value = example.value"
                >
                    {{ example.label }}
                </button>
            </div>
        </div>
    </div>
</template>
