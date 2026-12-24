<script setup lang="ts">
import { computed, ref } from 'vue';
import { brDate, todayIso } from '../tools/dates';
import { useLazyModule } from '../tools/lazy';
import LazyStatus from './LazyStatus.vue';

// Consulta um código NCM (com a hierarquia, do capítulo ao item acima dele) ou busca pelo texto
// das descrições, e confere se um código de oito dígitos estava em vigor numa data. A tabela tem
// cerca de 800 kB e só é baixada quando o cartão aparece.
const { target, module: tool, failed, load } = useLazyModule(() => import('../tools/ncm'));

const value = ref('0101.21.00');
const date = ref(todayIso());

const outcome = computed(() => tool.value?.lookupNcm(value.value) ?? null);
const onDate = computed(() =>
    tool.value && outcome.value?.kind === 'code' && outcome.value.eightDigits
        ? tool.value.inForceOn(value.value, date.value)
        : null,
);
</script>

<template>
    <div ref="target" class="capi-tool is-compact">
        <label class="capi-field">
            <span>Código NCM ou palavras da descrição</span>
            <input
                v-model="value"
                type="text"
                spellcheck="false"
                autocomplete="off"
                placeholder="0101.21.00 ou café torrado"
                aria-describedby="ncm-tool-result"
                @focus="load"
            />
        </label>

        <LazyStatus :loaded="tool !== null" :failed="failed" what="a tabela NCM" @retry="load" />

        <template v-if="tool && outcome">
            <div class="capi-row">
                <span class="capi-hint">Exemplos:</span>
                <button
                    v-for="example in tool.NCM_EXAMPLES"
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
                id="ncm-tool-result"
                class="capi-result"
                :class="outcome.info ? 'is-valid' : 'is-invalid'"
                aria-live="polite"
            >
                <template v-if="outcome.info">
                    <p class="capi-verdict">
                        {{ outcome.info.formatted }}
                        <span class="capi-reason-text">{{ outcome.info.description }}</span>
                    </p>
                    <ol class="capi-tree">
                        <li v-for="item in outcome.info.hierarchy" :key="item.code">
                            <button type="button" class="capi-chip" @click="value = item.formatted">
                                {{ item.formatted }}
                            </button>
                            <span class="capi-tree-level">{{ tool.levelOf(item.code) }}</span>
                            <span>{{ item.description }}</span>
                        </li>
                        <li class="is-current">
                            <code>{{ outcome.info.formatted }}</code>
                            <span class="capi-tree-level">{{
                                tool.levelOf(outcome.info.code)
                            }}</span>
                            <span>{{ outcome.info.description }}</span>
                        </li>
                    </ol>
                    <dl>
                        <dt>isValid()</dt>
                        <dd>
                            <code>{{ outcome.valid }}</code>
                            {{
                                outcome.valid
                                    ? 'código de oito dígitos, o que vai na nota fiscal'
                                    : 'só um subitem de oito dígitos vale na nota fiscal'
                            }}
                        </dd>
                        <dt>início da vigência</dt>
                        <dd>{{ brDate(outcome.info.startDate) }}</dd>
                    </dl>
                </template>
                <p v-else class="capi-verdict">
                    {{ outcome.formatted }} não está na tabela vigente
                    <span class="capi-reason-text">
                        <code>find()</code> dá <code>null</code> e <code>isValid()</code> dá
                        <code>false</code>.
                        <template v-if="outcome.chapter">
                            O capítulo {{ outcome.chapter.code }} é
                            {{ outcome.chapter.description }}
                        </template>
                        <template v-else>
                            Nem o capítulo {{ outcome.formatted.slice(0, 2) }} existe.
                        </template>
                    </span>
                </p>
            </div>

            <div
                v-else
                id="ncm-tool-result"
                class="capi-result"
                :class="outcome.results.length > 0 ? 'is-info' : 'is-invalid'"
                aria-live="polite"
            >
                <p class="capi-verdict">
                    {{
                        outcome.results.length === 0
                            ? 'Nenhum código'
                            : outcome.more
                              ? `Os ${outcome.results.length} primeiros códigos`
                              : outcome.results.length === 1
                                ? '1 código'
                                : `${outcome.results.length} códigos`
                    }}
                    <span class="capi-reason-text">
                        Códigos de oito dígitos cuja descrição, somada às dos itens acima dele
                        (menos a do capítulo), tem todas as palavras, sem diferença de acento e
                        caixa.
                    </span>
                </p>
                <div v-if="outcome.results.length > 0" class="capi-table-wrap">
                    <table class="capi-table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Descrição</th>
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
                                <td>
                                    <span class="capi-tree-path">
                                        {{
                                            item.hierarchy
                                                .slice(1)
                                                .map((parent) => parent.description)
                                                .join(' › ')
                                        }}
                                    </span>
                                    {{ item.description }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div v-if="onDate" class="capi-tool-gen">
                <p class="capi-tool-gen-title">Em vigor numa data</p>
                <div class="capi-row">
                    <label class="capi-inline">
                        <span>Data</span>
                        <input v-model="date" type="date" min="2022-04-01" max="9999-12-31" />
                    </label>
                    <span class="capi-hint">O histórico embutido começa em 01/04/2022.</span>
                </div>
                <div
                    class="capi-result"
                    :class="onDate.ok && onDate.value ? 'is-valid' : 'is-invalid'"
                    aria-live="polite"
                >
                    <p v-if="onDate.ok" class="capi-verdict">
                        {{ onDate.value ? 'Em vigor' : 'Fora de vigor' }} em {{ brDate(date) }}
                        <span class="capi-reason-text">
                            <code>isValidOn('{{ value.trim() }}', '{{ date }}')</code> dá
                            <code>{{ onDate.value }}</code>.
                        </span>
                    </p>
                    <p v-else class="capi-verdict">
                        Data fora do histórico
                        <span class="capi-reason-text">{{ onDate.error }}</span>
                    </p>
                </div>
            </div>
        </template>
    </div>
</template>
