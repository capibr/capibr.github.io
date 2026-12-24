<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLazyModule } from '../tools/lazy';
import type { BankLookupBy } from '../tools/banks';
import LazyStatus from './LazyStatus.vue';

// Consulta um participante do STR pelo código de três dígitos ou pelo ISPB, filtra a lista pelo
// nome e mostra os participantes sem código. A lista vem com o pacote e só é baixada quando o
// cartão aparece.
const { target, module: tool, failed, load } = useLazyModule(() => import('../tools/banks'));

const by = ref<BankLookupBy>('code');
const value = ref('001');
const name = ref('');

const lookups: { value: BankLookupBy; label: string }[] = [
    { value: 'code', label: 'Código (COMPE)' },
    { value: 'ispb', label: 'ISPB' },
];

const examples = computed(() => tool.value?.BANK_EXAMPLES[by.value] ?? []);
const outcome = computed(() => tool.value?.lookupBank(by.value, value.value) ?? null);
const facts = computed(() =>
    outcome.value?.bank ? (tool.value?.bankFacts(outcome.value.bank) ?? []) : [],
);
const byName = computed(() => tool.value?.filterBanksByName(name.value) ?? null);
const withoutCode = computed(() => tool.value?.banksWithoutCode() ?? []);

function pickExample(example: string): void {
    value.value = example;
}

function pickIspb(ispb: string): void {
    by.value = 'ispb';
    value.value = ispb;
}

function switchTo(next: BankLookupBy): void {
    by.value = next;
    value.value = next === 'code' ? '001' : '60701190';
}
</script>

<template>
    <div ref="target" class="capi-tool is-compact">
        <div class="capi-row" role="radiogroup" aria-label="Buscar por">
            <span class="capi-hint">Buscar por:</span>
            <label v-for="option in lookups" :key="option.value" class="capi-check">
                <input
                    type="radio"
                    name="banks-tool-by"
                    :value="option.value"
                    :checked="by === option.value"
                    @change="switchTo(option.value)"
                />
                <span>{{ option.label }}</span>
            </label>
        </div>

        <label class="capi-field">
            <span>{{ by === 'code' ? 'Código de três dígitos' : 'ISPB de até oito dígitos' }}</span>
            <input
                v-model="value"
                type="text"
                inputmode="numeric"
                spellcheck="false"
                autocomplete="off"
                :placeholder="by === 'code' ? '001' : '60701190'"
                aria-describedby="banks-tool-result"
                @focus="load"
            />
        </label>

        <LazyStatus :loaded="tool !== null" :failed="failed" what="a lista do STR" @retry="load" />

        <template v-if="tool && outcome">
            <div class="capi-row">
                <span class="capi-hint">Exemplos:</span>
                <button
                    v-for="example in examples"
                    :key="example"
                    type="button"
                    class="capi-chip"
                    @click="pickExample(example)"
                >
                    {{ example }}
                </button>
            </div>

            <div
                id="banks-tool-result"
                class="capi-result"
                :class="outcome.bank ? 'is-valid' : 'is-invalid'"
                aria-live="polite"
            >
                <template v-if="outcome.bank">
                    <p class="capi-verdict">
                        {{ outcome.bank.shortName }}
                        <span class="capi-reason-text">
                            Resultado de <code>{{ outcome.call }}</code>.
                        </span>
                    </p>
                    <dl>
                        <template v-for="fact in facts" :key="fact.label">
                            <dt>{{ fact.label }}</dt>
                            <dd>{{ fact.value }}</dd>
                        </template>
                    </dl>
                </template>
                <p v-else class="capi-verdict">
                    Nenhum participante
                    <span class="capi-reason-text">
                        <code>{{ outcome.call }}</code> devolve <code>null</code>:
                        {{
                            by === 'code'
                                ? 'nenhum participante tem esse código, ou o valor não tem de 1 a 3 dígitos.'
                                : 'nenhum participante tem esse ISPB, ou o valor não tem de 1 a 8 dígitos.'
                        }}
                        Espaços saem e zeros completam à esquerda; ponto, hífen ou letra fazem a
                        busca não achar nada.
                    </span>
                </p>
            </div>

            <div class="capi-tool-gen">
                <p class="capi-tool-gen-title">Procurar pelo nome</p>
                <p class="capi-tool-gen-note">
                    O pacote busca só pelo código e pelo ISPB. Este filtro é desta página: ele
                    percorre o que <code>all()</code> devolve, sem diferença de acento e caixa.
                </p>
                <label class="capi-field">
                    <span>Parte do nome</span>
                    <input
                        v-model="name"
                        type="text"
                        spellcheck="false"
                        autocomplete="off"
                        placeholder="caixa econômica"
                    />
                </label>
                <div v-if="byName && byName.total > 0" class="capi-table-wrap">
                    <table class="capi-table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>ISPB</th>
                                <th>Nome reduzido</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="bank in byName.banks" :key="bank.ispb">
                                <td>
                                    <code>{{ bank.code ?? 'sem' }}</code>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        class="capi-chip"
                                        @click="pickIspb(bank.ispb)"
                                    >
                                        {{ bank.ispb }}
                                    </button>
                                </td>
                                <td>{{ bank.shortName }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p v-if="byName && byName.total > byName.banks.length" class="capi-hint">
                    Mostrando {{ byName.banks.length }} de {{ byName.total }}. Digite mais do nome
                    para afinar.
                </p>
                <p v-else-if="name.trim() !== '' && byName && byName.total === 0" class="capi-hint">
                    Nenhum participante com esse nome.
                </p>
            </div>

            <div class="capi-tool-gen">
                <p class="capi-tool-gen-title">
                    Os {{ withoutCode.length }} participantes sem código
                </p>
                <p class="capi-tool-gen-note">
                    Os sistemas do Banco Central e as câmaras do mercado não têm código de três
                    dígitos: <code>findByCode()</code> nunca os acha, só <code>findByIspb()</code>.
                </p>
                <div class="capi-ddd-grid">
                    <button
                        v-for="bank in withoutCode"
                        :key="bank.ispb"
                        type="button"
                        class="capi-chip is-label"
                        @click="pickIspb(bank.ispb)"
                    >
                        {{ bank.shortName }}
                    </button>
                </div>
            </div>
        </template>
    </div>
</template>
