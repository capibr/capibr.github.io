<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { buildPixCode, inspectDoc, type PixCodeInput } from '../tools/docs';

// Builds a static Pix copia e cola from the key, the payee, the city, the
// amount and the txid, with build() of the package, and reads it back.
const input = ref<PixCodeInput>({
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amount: '100,50',
    txid: 'abc123',
    infoAdicional: '',
});
const outcome = computed(() => buildPixCode(input.value));
const facts = computed(() =>
    outcome.value.ok ? inspectDoc('pix-copia-e-cola', outcome.value.code).facts : [],
);
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-form-grid">
            <label class="capi-field">
                <span>Chave Pix</span>
                <input v-model="input.key" type="text" spellcheck="false" autocomplete="off" />
            </label>
            <label class="capi-field">
                <span>Nome do recebedor (até 25)</span>
                <input v-model="input.merchantName" type="text" autocomplete="off" />
            </label>
            <label class="capi-field">
                <span>Cidade (até 15)</span>
                <input v-model="input.merchantCity" type="text" autocomplete="off" />
            </label>
            <label class="capi-field">
                <span>Valor em reais (opcional)</span>
                <input v-model="input.amount" type="text" inputmode="decimal" autocomplete="off" />
            </label>
            <label class="capi-field">
                <span>txid (opcional)</span>
                <input v-model="input.txid" type="text" spellcheck="false" autocomplete="off" />
            </label>
            <label class="capi-field">
                <span>Mensagem (opcional)</span>
                <input v-model="input.infoAdicional" type="text" autocomplete="off" />
            </label>
        </div>

        <div class="capi-result" :class="outcome.ok ? 'is-valid' : 'is-invalid'" aria-live="polite">
            <template v-if="outcome.ok">
                <p class="capi-verdict">Código montado</p>
                <dl>
                    <dt>build()</dt>
                    <dd>
                        <code>{{ outcome.code }}</code>
                        <CopyButton :text="outcome.code" compact label="Copiar o código" />
                    </dd>
                    <template v-for="fact in facts" :key="fact.label">
                        <dt>{{ fact.label }}</dt>
                        <dd>{{ fact.value }}</dd>
                    </template>
                </dl>
            </template>
            <p v-else class="capi-verdict">
                Não deu para montar
                <span class="capi-reason-text">{{ outcome.error }}</span>
            </p>
        </div>
    </div>
</template>
