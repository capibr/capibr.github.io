<script setup lang="ts">
import { computed, ref } from 'vue';
import { dddGroups, lookupDdd } from '../tools/ddd';
import { describeUf } from '../tools/ufs';

// Consulta um DDD (o estado, os estados que ele alcança e alguns municípios) e lista os 67 códigos
// em vigor por estado.
const examples = ['11', '(61)', '065', '52'];
const value = ref(examples[0]);
const outcome = computed(() => lookupDdd(value.value));
const groups = dddGroups();
</script>

<template>
    <div class="capi-tool is-compact">
        <label class="capi-field">
            <span>DDD</span>
            <input
                v-model="value"
                type="text"
                inputmode="numeric"
                spellcheck="false"
                autocomplete="off"
                placeholder="11"
                aria-describedby="ddd-tool-result"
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

        <div
            id="ddd-tool-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <template v-if="outcome.info">
                <p class="capi-verdict">DDD {{ outcome.info.ddd }} em vigor</p>
                <dl>
                    <dt>estado</dt>
                    <dd>{{ describeUf(outcome.info.uf) }}</dd>
                    <dt>atende</dt>
                    <dd>{{ outcome.info.ufs.map(describeUf).join(' e ') }}</dd>
                    <dt>municípios</dt>
                    <dd>{{ outcome.info.cities.join(', ') }} e outros</dd>
                    <dt>info()</dt>
                    <dd>
                        <code>{{ JSON.stringify(outcome.info) }}</code>
                    </dd>
                </dl>
            </template>
            <p v-else class="capi-verdict">
                Não é um DDD em vigor
                <span class="capi-reason-text">
                    O código tem dois dígitos de 1 a 9 e precisa estar na tabela da Anatel: 20, 52 e
                    90, por exemplo, não existem. <code>info()</code> devolve <code>null</code>.
                </span>
            </p>
        </div>

        <div class="capi-tool-gen">
            <p class="capi-tool-gen-title">Os 67 DDDs por estado</p>
            <div class="capi-table-wrap">
                <table class="capi-table">
                    <tbody>
                        <tr v-for="group in groups" :key="group.uf">
                            <td>{{ group.uf }} ({{ group.name }})</td>
                            <td>
                                <div class="capi-ddd-grid">
                                    <button
                                        v-for="code in group.codes"
                                        :key="code"
                                        type="button"
                                        class="capi-chip"
                                        @click="value = code"
                                    >
                                        {{ code }}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>
