<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { copyText } from '../tools/clipboard';

// Um botão de copiar que confirma no lugar: o ícone vira um sinal de certo e o rótulo vira
// "Copiado", anunciado aos leitores de tela.
const props = withDefaults(
    defineProps<{ text: string; label?: string; done?: string; compact?: boolean }>(),
    { label: 'Copiar', done: 'Copiado', compact: false },
);

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(): Promise<void> {
    await copyText(props.text);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <button
        type="button"
        class="capi-copybtn"
        :class="{ 'is-copied': copied, 'is-compact': props.compact }"
        :aria-label="props.compact ? `${props.label}: ${props.text}` : undefined"
        @click="copy"
    >
        <svg v-if="!copied" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="8" y="8" width="12" height="12" rx="2.5" />
            <path
                d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"
            />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <span :class="{ 'capi-sr': props.compact }" aria-live="polite">{{
            copied ? props.done : props.label
        }}</span>
    </button>
</template>
