<script setup lang="ts">
import { ref } from 'vue';
import { generateIes, IE_STATES } from '../tools/ie';
import GeneratedList from './GeneratedList.vue';
import { clampCount } from '../tools/shared';

const uf = ref('SP');
const count = ref(1);
const items = ref<string[]>([]);

function run(): void {
    // O campo mostra a quantidade que foi gerada de fato (de 1 a 100).
    count.value = clampCount(count.value);
    items.value = generateIes(count.value, uf.value);
}
</script>

<template>
    <div class="capi-tool">
        <div class="capi-row">
            <label class="capi-inline">
                <span>Estado</span>
                <select v-model="uf" aria-label="Estado (UF)">
                    <option v-for="option in IE_STATES" :key="option.uf" :value="option.uf">
                        {{ option.uf }} ({{ option.name }})
                    </option>
                </select>
            </label>
            <label class="capi-inline">
                <span>Quantidade</span>
                <input v-model.number="count" type="number" min="1" max="100" />
            </label>
            <button type="button" class="capi-button is-brand" @click="run">Gerar IE</button>
        </div>

        <GeneratedList :items="items" hint='Escolha o estado e clique em "Gerar IE".' />
    </div>
</template>
