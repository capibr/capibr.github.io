<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import {
    defaultForm,
    GERADOR_BRANDS,
    GERADOR_KINDS,
    generateRecord,
    PIX_OPTIONS,
    recordFields,
    SEX_OPTIONS,
    type GeradorKind,
    type GeradorOutcome,
} from '../tools/gerador';
import { UF_OPTIONS } from '../tools/ufs';

// Generates a fake person, company, vehicle or test card with @capibr/gerador,
// with the options of each generator, shows the fields and copies the record
// as JSON. With a seed, the same options give the same record every time.
// The props set the first options shown: with a seed and a reference date, the
// first record is always the same.
const props = defineProps<{
    kind?: GeradorKind;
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
const outcome = ref<GeradorOutcome>(generateRecord(form.value));
const fields = computed(() => (outcome.value.ok ? recordFields(outcome.value.record) : []));
const hasUf = computed(() => form.value.kind === 'pessoa' || form.value.kind === 'empresa');

function run(): void {
    outcome.value = generateRecord(form.value);
}

function pick(kind: GeradorKind): void {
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
            <label v-for="option in GERADOR_KINDS" :key="option.value" class="capi-check">
                <input
                    type="radio"
                    name="gerador-kind"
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
            <label v-if="form.kind === 'pessoa'" class="capi-field">
                <span>Sexo</span>
                <select v-model="form.sex">
                    <option v-for="option in SEX_OPTIONS" :key="option.value" :value="option.value">
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <label v-if="form.kind === 'pessoa'" class="capi-field">
                <span>Chave PIX</span>
                <select v-model="form.pix">
                    <option v-for="option in PIX_OPTIONS" :key="option.value" :value="option.value">
                        {{ option.label }}
                    </option>
                </select>
            </label>
            <label v-if="form.kind === 'cartao'" class="capi-field">
                <span>Bandeira</span>
                <select v-model="form.brand">
                    <option
                        v-for="option in GERADOR_BRANDS"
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
            <label v-if="form.kind === 'empresa'" class="capi-check">
                <input v-model="form.alphanumeric" type="checkbox" />
                <span>CNPJ alfanumérico</span>
            </label>
            <label v-if="form.kind === 'veiculo'" class="capi-check">
                <input v-model="form.oldPlate" type="checkbox" />
                <span>Placa no padrão antigo</span>
            </label>
            <button type="button" class="capi-button is-brand" @click="run">Gerar</button>
        </div>
        <p class="capi-hint">
            Com a mesma semente e a mesma data de referência, as mesmas opções dão sempre o mesmo
            registro, aqui, no pacote TypeScript e no PHP. Sem semente, cada clique sorteia outro.
        </p>

        <div
            id="gerador-tool-result"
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
