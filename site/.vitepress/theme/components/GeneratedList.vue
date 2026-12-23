<script setup lang="ts">
import CopyButton from './CopyButton.vue';

// A saída de um gerador: uma linha por item, cada uma com o seu botão de copiar, e um botão que
// copia tudo quando há mais de um.
const props = defineProps<{ items: string[]; hint: string }>();
</script>

<template>
    <div v-if="props.items.length" class="capi-list" aria-live="polite">
        <ol class="capi-list-items">
            <li v-for="(item, i) in props.items" :key="`${i}-${item}`" class="capi-list-item">
                <code>{{ item }}</code>
                <CopyButton :text="item" compact :label="`Copiar ${item}`" />
            </li>
        </ol>
        <CopyButton
            v-if="props.items.length > 1"
            :text="props.items.join('\n')"
            :label="`Copiar todos (${props.items.length})`"
            :done="`${props.items.length} copiados`"
        />
    </div>
    <p v-else class="capi-list-empty">{{ props.hint }}</p>
</template>
