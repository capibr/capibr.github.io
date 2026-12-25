<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import {
    defaultForm,
    RECORD_BRANDS,
    RECORD_KINDS,
    generateRecord,
    PIX_OPTIONS,
    recordFields,
    SEX_OPTIONS,
    type RecordKind,
    type RecordOutcome,
} from '../tools/fake-data';
import { UF_OPTIONS } from '../tools/ufs';

// Gera uma pessoa, uma empresa, um veículo ou um cartão de teste falsos com o @capibr/fake-data,
// com as opções de cada função, mostra os campos e copia o registro como JSON. Com uma semente, as
// mesmas opções dão sempre o mesmo registro. As props definem as primeiras opções mostradas: com
// uma semente e uma data de referência, o primeiro registro é sempre o mesmo.
const props = defineProps<{
    kind?: RecordKind;
    uf?: string;
    seed?: string;
    referenceDate?: string;
}>();

const form = ref({
    ...defaultForm(),
    ...(props.kind ? { kind: props.kind } : {}),
    uf: props.uf ?? '',
    seed: props.seed ?? '',
    referenceDate: props.referenceDate ?? '',
});
const outcome = ref<RecordOutcome>(generateRecord(form.value));
const fields = computed(() => (outcome.value.ok ? recordFields(outcome.value.record) : []));
const hasUf = computed(() => form.value.kind === 'person' || form.value.kind === 'company');

function run(): void {
    outcome.value = generateRecord(form.value);
}

function pick(kind: RecordKind): void {
    form.value.kind = kind;
    run();
}
</script>

<template>
    <div class="capi-tool is-compact">
        <p class="capi-tool-gen-note is-warning">
            Dados falsos, só para testes. Nomes, documentos, endereços e contatos são inventados e
            podem coincidir com os de alguém de verdade: não use para cadastros reais nem para se
            passar por ninguém.
        </p>

        <div class="capi-row" role="radiogroup" aria-label="O que gerar">
            <label v-for="option in RECORD_KINDS" :key="option.value" class="capi-check">
                <input
                    type="radio"
                    name="fake-data-kind"
                    :value="option.value"
                    :checked="form.kind === option.value"
                    @change="pick(option.value)"
                />
                <span>{{ option.label }}</span>
            </label>
        </div>

        <div class="capi-form-grid">
            <label v-if="hasUf" class="capi-field">
                <span>Estado (UF)</span>
                <select v-model="form.uf">
                    <option value="">Sorteado</option>
                    <option v-for="option in UF_OPTIONS" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <label v-if="form.kind === 'person'" class="capi-field">
                <span>Sexo</span>
                <select v-model="form.sex">
                    <option v-for="option in SEX_OPTIONS" :key="option.value" :value="option.value">
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <label v-if="form.kind === 'person'" class="capi-field">
                <span>Chave Pix</span>
                <select v-model="form.pix">
                    <option v-for="option in PIX_OPTIONS" :key="option.value" :value="option.value">
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <label v-if="form.kind === 'paymentCard'" class="capi-field">
                <span>Bandeira</span>
                <select v-model="form.brand">
                    <option
                        v-for="option in RECORD_BRANDS"
                        :key="option.value"
                        :value="option.value"
                    >
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <label class="capi-field">
                <span>Semente (opcional)</span>
                <input
                    v-model="form.seed"
                    type="text"
                    inputmode="numeric"
                    spellcheck="false"
                    autocomplete="off"
                    placeholder="42"
                />
            </label>
            <label class="capi-field">
                <span>Data de referência (opcional)</span>
                <input v-model="form.referenceDate" type="date" min="1900-01-01" />
            </label>
        </div>

        <div class="capi-row">
            <label class="capi-check">
                <input v-model="form.formatted" type="checkbox" />
                <span>Com máscara</span>
            </label>
            <label v-if="form.kind === 'company'" class="capi-check">
                <input v-model="form.alphanumeric" type="checkbox" />
                <span>CNPJ alfanumérico</span>
            </label>
            <label v-if="form.kind === 'vehicle'" class="capi-check">
                <input v-model="form.oldPlate" type="checkbox" />
                <span>Placa no padrão antigo</span>
            </label>
            <button type="button" class="capi-button is-brand" @click="run">Gerar</button>
        </div>
        <p class="capi-hint">
            Com a mesma semente e a mesma data de referência, as mesmas opções dão sempre o mesmo
            registro, aqui e nos pacotes das quatro linguagens. Sem semente, cada clique sorteia
            outro.
        </p>

        <div
            id="fake-data-tool-result"
            class="capi-result"
            :class="outcome.ok ? 'is-info' : 'is-invalid'"
            aria-live="polite"
        >
            <template v-if="outcome.ok">
                <p class="capi-verdict">
                    Registro de teste
                    <CopyButton :text="outcome.json" compact label="Copiar como JSON" />
                </p>
                <dl>
                    <template v-for="field in fields" :key="field.key">
                        <dt :title="field.key">{{ field.label }}</dt>
                        <dd>
                            <code>{{ field.value }}</code>
                        </dd>
                    </template>
                    <dt>chamada</dt>
                    <dd>
                        <code>{{ outcome.call }}</code>
                    </dd>
                </dl>
            </template>
            <p v-else class="capi-verdict">
                Não deu para gerar
                <span class="capi-reason-text">{{ outcome.error }}</span>
            </p>
        </div>
    </div>
</template>
