<script setup lang="ts">
// O aviso das ferramentas que baixam uma tabela grande (NCM, CFOP, municípios, bancos) enquanto
// ela não chegou, ou quando o download falhou.
defineProps<{ loaded: boolean; failed: boolean; what: string }>();
defineEmits<{ retry: [] }>();
</script>

<template>
    <p v-if="failed" class="capi-hint capi-lazy-status" role="alert">
        Não deu para baixar {{ what }}.
        <button type="button" class="capi-chip is-label" @click="$emit('retry')">
            Tentar de novo
        </button>
    </p>
    <p v-else-if="!loaded" class="capi-hint capi-lazy-status" aria-live="polite">
        Carregando {{ what }}...
    </p>
</template>
