<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import { addDays, countDays, longDate, todayIso } from '../tools/calendario';
import { UF_OPTIONS } from '../tools/ufs';

// Adds business days to a date and counts the business days between two dates,
// with the national holidays, the state's when one is picked and, optionally,
// the federal optional days off.
const today = todayIso();
const uf = ref('');
const withOptional = ref(false);

const start = ref(today);
const amount = ref(10);
const added = computed(() => addDays(start.value, amount.value, uf.value, withOptional.value));

const from = ref(`${today.slice(0, 4)}-01-01`);
const to = ref(`${today.slice(0, 4)}-12-31`);
const counted = computed(() => countDays(from.value, to.value, uf.value, withOptional.value));

const options = computed(() => {
    const parts = [];
    if (uf.value) parts.push(`uf: '${uf.value}'`);
    if (withOptional.value) parts.push('optional: true');
    return parts.length ? `, { ${parts.join(', ')} }` : '';
});
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-row">
            <label class="capi-inline">
                <span>Estado</span>
                <select v-model="uf">
                    <option value="">Só os feriados nacionais</option>
                    <option v-for="option in UF_OPTIONS" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <label class="capi-check">
                <input v-model="withOptional" type="checkbox" />
                <span>Pontos facultativos também fecham</span>
            </label>
        </div>

        <p class="capi-tool-gen-title">Somar dias úteis</p>
        <div class="capi-row">
            <label class="capi-inline">
                <span>A partir de</span>
                <input v-model="start" type="date" min="1950-01-01" max="9999-12-31" />
            </label>
            <label class="capi-inline">
                <span>Dias úteis</span>
                <input v-model.number="amount" type="number" min="-5000" max="5000" />
            </label>
            <span class="capi-hint">Negativo anda para trás.</span>
        </div>
        <div class="capi-result" :class="added.ok ? 'is-info' : 'is-invalid'" aria-live="polite">
            <template v-if="added.ok">
                <p class="capi-big">
                    {{ longDate(added.value) }}
                    <CopyButton :text="added.value" compact label="Copiar a data" />
                </p>
                <dl>
                    <dt>chamada</dt>
                    <dd>
                        <code>addBusinessDays('{{ start }}', {{ amount }}{{ options }})</code>
                    </dd>
                    <dt>devolve</dt>
                    <dd>
                        <code>{{ JSON.stringify(added.value) }}</code>
                    </dd>
                </dl>
            </template>
            <p v-else class="capi-verdict">
                Não deu para somar
                <span class="capi-reason-text">{{ added.error }}</span>
            </p>
        </div>

        <div class="capi-tool-gen">
            <p class="capi-tool-gen-title">Contar dias úteis entre duas datas</p>
            <div class="capi-row">
                <label class="capi-inline">
                    <span>De</span>
                    <input v-model="from" type="date" min="1950-01-01" max="9999-12-31" />
                </label>
                <label class="capi-inline">
                    <span>Até</span>
                    <input v-model="to" type="date" min="1950-01-01" max="9999-12-31" />
                </label>
                <span class="capi-hint">Não conta a primeira data e conta a última.</span>
            </div>
            <div
                class="capi-result"
                :class="counted.ok ? 'is-info' : 'is-invalid'"
                aria-live="polite"
            >
                <template v-if="counted.ok">
                    <p class="capi-big">
                        {{ counted.value }}
                        {{ Math.abs(counted.value) === 1 ? 'dia útil' : 'dias úteis' }}
                    </p>
                    <dl>
                        <dt>chamada</dt>
                        <dd>
                            <code>businessDaysBetween('{{ from }}', '{{ to }}'{{ options }})</code>
                        </dd>
                    </dl>
                </template>
                <p v-else class="capi-verdict">
                    Não deu para contar
                    <span class="capi-reason-text">{{ counted.error }}</span>
                </p>
            </div>
        </div>
    </div>
</template>
