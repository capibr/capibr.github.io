<script setup lang="ts">
import { computed, ref } from 'vue';
import { brDate, todayIso } from '../tools/dates';
import { useLazyModule } from '../tools/lazy';
import LazyStatus from './LazyStatus.vue';

// Consulta um CFOP pelo código (título, nota explicativa, vigência e indicadores) ou busca pelo
// texto do título e da descrição. A tabela dos 619 códigos vem com o pacote e só é baixada quando
// o cartão aparece.
const { target, module: tool, failed, load } = useLazyModule(() => import('../tools/cfop'));

const value = ref('5102');
const date = ref(todayIso());

const outcome = computed(() => tool.value?.lookupCfop(value.value, date.value) ?? null);
</script>

<template>
    <div ref="target" class="capi-tool is-compact">
        <div class="capi-row">
            <label class="capi-field" style="flex: 1 1 260px">
                <span>CFOP ou palavras do título e da descrição</span>
                <input
                    v-model="value"
                    type="text"
                    spellcheck="false"
                    autocomplete="off"
                    placeholder="5.102 ou devolução"
                    aria-describedby="cfop-tool-result"
                    @focus="load"
                />
            </label>
            <label class="capi-inline">
                <span>Em vigor em</span>
                <input v-model="date" type="date" min="0001-01-01" max="9999-12-31" />
            </label>
        </div>

        <LazyStatus
            :loaded="tool !== null"
            :failed="failed"
            what="a tabela de CFOP"
            @retry="load"
        />

        <template v-if="tool && outcome">
            <div class="capi-row">
                <span class="capi-hint">Exemplos:</span>
                <button
                    v-for="example in tool.CFOP_EXAMPLES"
                    :key="example"
                    type="button"
                    class="capi-chip"
                    @click="value = example"
                >
                    {{ example }}
                </button>
            </div>

            <div
                v-if="outcome.kind === 'code'"
                id="cfop-tool-result"
                class="capi-result"
                :class="outcome.valid ? 'is-valid' : 'is-invalid'"
                aria-live="polite"
            >
                <template v-if="outcome.info">
                    <p class="capi-verdict">
                        {{ outcome.info.formatted }}
                        {{
                            outcome.valid === null
                                ? ''
                                : outcome.valid
                                  ? `em vigor em ${brDate(date)}`
                                  : `fora de vigor em ${brDate(date)}`
                        }}
                        <span class="capi-reason-text">{{ outcome.info.title }}</span>
                    </p>
                    <dl>
                        <dt>operação</dt>
                        <dd>{{ tool.describeOperation(outcome.info) }}</dd>
                        <dt>vigência</dt>
                        <dd>
                            de {{ brDate(outcome.info.startDate) }}
                            {{
                                outcome.info.endDate
                                    ? `a ${brDate(outcome.info.endDate)}`
                                    : 'em diante, sem fim'
                            }}
                        </dd>
                        <dt>indicadores</dt>
                        <dd>
                            <span
                                v-for="flag in tool.activeFlags(outcome.info)"
                                :key="flag.column"
                                class="capi-chip is-label capi-flag"
                                :title="flag.column"
                            >
                                {{ flag.label }}
                            </span>
                            <span v-if="tool.activeFlags(outcome.info).length === 0">nenhum</span>
                        </dd>
                        <dt>descrição</dt>
                        <dd class="capi-prose">{{ outcome.info.description }}</dd>
                        <dt>isValid()</dt>
                        <dd>
                            <code>{{
                                outcome.valid === null ? 'data inválida' : outcome.valid
                            }}</code>
                        </dd>
                    </dl>
                </template>
                <p v-else class="capi-verdict">
                    {{ outcome.formatted }} não está na tabela
                    <span class="capi-reason-text">
                        O código tem a forma de CFOP, mas nenhuma entrada da versão 2.10 o tem:
                        <code>find()</code> dá <code>null</code>.
                    </span>
                </p>
            </div>

            <div
                v-else
                id="cfop-tool-result"
                class="capi-result"
                :class="outcome.total > 0 ? 'is-info' : 'is-invalid'"
                aria-live="polite"
            >
                <p class="capi-verdict">
                    {{
                        outcome.total === 0
                            ? 'Nenhum CFOP'
                            : outcome.total === 1
                              ? '1 CFOP'
                              : `${outcome.total} CFOPs`
                    }}
                    <span class="capi-reason-text">
                        Os códigos cujo título ou descrição tem todos os termos, sem diferença de
                        acento e caixa{{
                            outcome.total > outcome.results.length
                                ? `; os ${outcome.results.length} primeiros`
                                : ''
                        }}. Um termo pode estar no meio de uma palavra.
                    </span>
                </p>
                <div v-if="outcome.total > 0" class="capi-table-wrap">
                    <table class="capi-table">
                        <thead>
                            <tr>
                                <th>CFOP</th>
                                <th>Título</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in outcome.results" :key="item.code">
                                <td>
                                    <button
                                        type="button"
                                        class="capi-chip"
                                        @click="value = item.formatted"
                                    >
                                        {{ item.formatted }}
                                    </button>
                                </td>
                                <td>{{ item.title }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </template>
    </div>
</template>
