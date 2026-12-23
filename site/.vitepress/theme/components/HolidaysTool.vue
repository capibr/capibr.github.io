<script setup lang="ts">
import { computed, ref } from 'vue';
import { brDate, checkDate, listHolidays, longDate, todayIso } from '../tools/calendar';
import { UF_OPTIONS } from '../tools/ufs';

// Os feriados de um ano (os nacionais e, quando um é escolhido, os do estado) e a consulta de uma
// data: se é feriado, se é dia útil e qual é o próximo feriado.
const today = todayIso();
const year = ref(Number(today.slice(0, 4)));
const uf = ref('');
const withOptional = ref(true);
const date = ref(today);

const list = computed(() => listHolidays(year.value, uf.value, withOptional.value));
const check = computed(() => checkDate(date.value, uf.value, withOptional.value));
const call = computed(() =>
    uf.value ? `holidays(${year.value}, { uf: '${uf.value}' })` : `holidays(${year.value})`,
);
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-row">
            <label class="capi-inline">
                <span>Ano</span>
                <input v-model.number="year" type="number" min="1950" max="9999" />
            </label>
            <label class="capi-inline">
                <span>Estado</span>
                <select v-model="uf">
                    <option value="">Só os nacionais</option>
                    <option v-for="option in UF_OPTIONS" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <label class="capi-check">
                <input v-model="withOptional" type="checkbox" />
                <span>Pontos facultativos federais</span>
            </label>
        </div>

        <div class="capi-result" :class="list.ok ? 'is-info' : 'is-invalid'" aria-live="polite">
            <template v-if="list.ok">
                <p class="capi-verdict">
                    {{ list.value.rows.length }}
                    {{ list.value.rows.length === 1 ? 'data' : 'datas' }} em {{ year }}
                    <span class="capi-reason-text">
                        Páscoa em {{ brDate(list.value.easter) }}. Resultado de
                        <code>{{ call }}</code>{{
                            withOptional ? '' : ', sem os pontos facultativos'
                        }}.
                    </span>
                </p>
                <div class="capi-table-wrap">
                    <table class="capi-table">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Dia</th>
                                <th>Nome</th>
                                <th>Tipo</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="row in list.value.rows"
                                :key="`${row.date}-${row.name}`"
                                :class="`is-${row.type}`"
                            >
                                <td>
                                    <code>{{ row.day }}</code>
                                </td>
                                <td class="is-nowrap">{{ row.weekday }}</td>
                                <td>
                                    {{ row.name }}
                                    <span v-if="row.law" class="capi-table-note">{{
                                        row.law
                                    }}</span>
                                </td>
                                <td>{{ row.typeLabel }}{{ row.uf ? ` (${row.uf})` : '' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
            <p v-else class="capi-verdict">
                Não deu para listar
                <span class="capi-reason-text">{{ list.error }}</span>
            </p>
        </div>

        <div class="capi-tool-gen">
            <p class="capi-tool-gen-title">Conferir uma data</p>
            <div class="capi-row">
                <label class="capi-inline">
                    <span>Data</span>
                    <input v-model="date" type="date" min="1950-01-01" max="9999-12-31" />
                </label>
                <span class="capi-hint"
                    >Usa o mesmo estado e a mesma opção de pontos facultativos.</span
                >
            </div>
            <div
                class="capi-result"
                :class="check.ok ? 'is-info' : 'is-invalid'"
                aria-live="polite"
            >
                <template v-if="check.ok">
                    <p class="capi-verdict">
                        {{
                            check.value.holiday
                                ? 'É feriado'
                                : check.value.match
                                  ? 'Ponto facultativo, não é feriado'
                                  : 'Não é feriado'
                        }}
                        <span class="capi-reason-text">
                            {{ longDate(date)
                            }}{{ check.value.match ? `: ${check.value.match.name}` : '' }}.
                        </span>
                    </p>
                    <dl>
                        <dt>isHoliday()</dt>
                        <dd>
                            <code>{{ check.value.holiday }}</code>
                        </dd>
                        <dt>dia útil</dt>
                        <dd>{{ check.value.business ? 'Sim' : 'Não' }}</dd>
                        <dt>próximo feriado</dt>
                        <dd>{{ longDate(check.value.next.date) }}: {{ check.value.next.name }}</dd>
                    </dl>
                </template>
                <p v-else class="capi-verdict">
                    Data inválida
                    <span class="capi-reason-text">{{ check.error }}</span>
                </p>
            </div>
        </div>
    </div>
</template>
