<script setup lang="ts">
import { ref } from 'vue';
import { generateCnpjs } from '../tools/cnpj';
import GeneratedList from './GeneratedList.vue';
import { clampCount } from '../tools/shared';

const formatted = ref(true);
const alphanumeric = ref(false);
const count = ref(1);
const items = ref<string[]>([]);

function run(): void {
    // O campo mostra a quantidade que foi gerada de fato (de 1 a 100).
    count.value = clampCount(count.value);
    items.value = generateCnpjs(count.value, formatted.value, alphanumeric.value);
}
</script>

<template>
    <div class="capi-tool">
        <div class="capi-row">
            <label class="capi-check">
                <input v-model="formatted" type="checkbox" />
                <span>Formatado (00.000.000/0000-00)</span>
            </label>
            <label class="capi-check">
                <input v-model="alphanumeric" type="checkbox" />
                <span>Alfanumérico (com letras)</span>
            </label>
            <label class="capi-inline">
                <span>Quantidade</span>
                <input v-model.number="count" type="number" min="1" max="100" />
            </label>
            <button type="button" class="capi-button is-brand" @click="run">Gerar CNPJ</button>
        </div>

        <GeneratedList :items="items" hint='Clique em "Gerar CNPJ" para criar números válidos.' />
    </div>
</template>
