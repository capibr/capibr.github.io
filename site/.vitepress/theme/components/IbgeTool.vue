<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLazyModule } from '../tools/lazy';
import { UF_OPTIONS } from '../tools/ufs';
import LazyStatus from './LazyStatus.vue';

// Busca municípios pelo nome (numa UF ou em todas), mostra a UF escolhida e confere um código de
// município de sete dígitos. A tabela dos 5.571 municípios vem com o pacote e só é baixada quando o
// cartão aparece.
const { target, module: tool, failed, load } = useLazyModule(() => import('../tools/ibge'));

const name = ref('sao paulo');
const uf = ref('');
const code = ref('5103403');

const found = computed(() => tool.value?.searchByName(name.value, uf.value) ?? null);
const state = computed(() => (uf.value ? (tool.value?.stateSummary(uf.value) ?? null) : null));
const check = computed(() => tool.value?.checkMunicipalityCode(code.value) ?? null);
const call = computed(() =>
    uf.value
        ? `searchMunicipalities(${quote(name.value)}, '${uf.value}')`
        : `searchMunicipalities(${quote(name.value)})`,
);

function quote(text: string): string {
    return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

const verdictTitle: Record<string, string> = {
    found: 'Código válido, município na tabela',
    exception: 'Código válido, um dos nove fora da regra',
    unknown: 'Código válido, mas fora da tabela',
    bad_check_digit: 'Dígito verificador errado',
    unknown_uf: 'Não é o código de uma UF',
    invalid_format: 'Não tem a forma de código',
};
</script>

<template>
    <div ref="target" class="capi-tool is-compact">
        <div class="capi-row">
            <label class="capi-field" style="flex: 1 1 260px">
                <span>Nome do município</span>
                <input
                    v-model="name"
                    type="text"
                    spellcheck="false"
                    autocomplete="off"
                    placeholder="sao paulo"
                    aria-describedby="ibge-tool-search"
                    @focus="load"
                />
            </label>
            <label class="capi-inline">
                <span>Estado</span>
                <select v-model="uf" @focus="load">
                    <option value="">Todos</option>
                    <option v-for="option in UF_OPTIONS" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
        </div>

        <LazyStatus
            :loaded="tool !== null"
            :failed="failed"
            what="a tabela de municípios"
            @retry="load"
        />

        <template v-if="tool && found && check">
            <div class="capi-row">
                <span class="capi-hint">Exemplos:</span>
                <button
                    v-for="example in tool.SEARCH_EXAMPLES"
                    :key="example"
                    type="button"
                    class="capi-chip"
                    @click="name = example"
                >
                    {{ example }}
                </button>
            </div>

            <div v-if="state" class="capi-result is-info">
                <p class="capi-verdict">
                    {{ state.state.name }} ({{ state.state.uf }})
                    <span class="capi-reason-text">
                        Código IBGE {{ state.state.code }}, região {{ state.state.region }},
                        {{ state.count.toLocaleString('pt-BR') }} municípios. Resultado de
                        <code>findState('{{ state.state.uf }}')</code>.
                    </span>
                </p>
            </div>

            <div
                id="ibge-tool-search"
                class="capi-result"
                :class="found.total > 0 ? 'is-info' : 'is-invalid'"
                aria-live="polite"
            >
                <p class="capi-verdict">
                    {{
                        found.total === 0
                            ? 'Nenhum município'
                            : found.total === 1
                              ? '1 município'
                              : `${found.total.toLocaleString('pt-BR')} municípios`
                    }}
                    <span class="capi-reason-text">
                        Resultado de <code>{{ call }}</code>{{
                            found.total > found.municipalities.length
                                ? `, os ${found.municipalities.length} primeiros`
                                : ''
                        }}. Primeiro os nomes iguais, depois os que começam pelo texto, depois os
                        que o contêm.
                    </span>
                </p>
                <div v-if="found.total > 0" class="capi-table-wrap">
                    <table class="capi-table">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Município</th>
                                <th>UF</th>
                                <th>Região imediata</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in found.municipalities" :key="item.code">
                                <td>
                                    <button
                                        type="button"
                                        class="capi-chip"
                                        @click="code = String(item.code)"
                                    >
                                        {{ item.code }}
                                    </button>
                                </td>
                                <td>{{ item.name }}</td>
                                <td>{{ item.uf }}</td>
                                <td>{{ item.immediateRegionName }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="capi-tool-gen">
                <p class="capi-tool-gen-title">Conferir um código de município</p>
                <label class="capi-field">
                    <span>Código IBGE de sete dígitos</span>
                    <input
                        v-model="code"
                        type="text"
                        inputmode="numeric"
                        spellcheck="false"
                        autocomplete="off"
                        placeholder="5103403"
                        aria-describedby="ibge-tool-code"
                    />
                </label>
                <div class="capi-row">
                    <span class="capi-hint">Exemplos:</span>
                    <button
                        v-for="example in tool.CODE_EXAMPLES"
                        :key="example"
                        type="button"
                        class="capi-chip"
                        @click="code = example"
                    >
                        {{ example }}
                    </button>
                </div>
                <div
                    id="ibge-tool-code"
                    class="capi-result"
                    :class="check.valid ? 'is-valid' : 'is-invalid'"
                    aria-live="polite"
                >
                    <p class="capi-verdict">
                        {{ verdictTitle[check.verdict] }}
                        <span class="capi-reason-text">
                            <template v-if="check.verdict === 'exception'">
                                Pela regra o sétimo dígito seria {{ check.expectedDigit }}, mas o
                                código está na tabela oficial assim, e o pacote o aceita.
                            </template>
                            <template v-else-if="check.verdict === 'unknown'">
                                A forma, a UF e o dígito conferem, então
                                <code>isValidMunicipalityCode()</code> dá <code>true</code>, mas
                                nenhum município da DTB 2025 tem esse código:
                                <code>findMunicipality()</code> dá <code>null</code>.
                            </template>
                            <template v-else-if="check.verdict === 'bad_check_digit'">
                                Pela regra, o sétimo dígito seria {{ check.expectedDigit }}.
                            </template>
                            <template v-else-if="check.verdict === 'unknown_uf'">
                                Os dois primeiros dígitos são o código IBGE da UF, de 11 (RO) a 53
                                (DF).
                            </template>
                            <template v-else-if="check.verdict === 'invalid_format'">
                                Um código de município tem exatamente sete dígitos, sem pontos nem
                                espaços no meio.
                            </template>
                        </span>
                    </p>
                    <dl v-if="check.municipality">
                        <dt>município</dt>
                        <dd>{{ check.municipality.name }} ({{ check.municipality.uf }})</dd>
                        <dt>região intermediária</dt>
                        <dd>
                            {{ check.municipality.intermediateRegionName }} ({{
                                check.municipality.intermediateRegionCode
                            }})
                        </dd>
                        <dt>região imediata</dt>
                        <dd>
                            {{ check.municipality.immediateRegionName }} ({{
                                check.municipality.immediateRegionCode
                            }})
                        </dd>
                        <dt>findMunicipality()</dt>
                        <dd>
                            <code>{{ JSON.stringify(check.municipality) }}</code>
                        </dd>
                    </dl>
                </div>
            </div>
        </template>
    </div>
</template>
