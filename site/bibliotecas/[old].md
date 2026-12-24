---
search: false
sidebar: false
aside: false
outline: false
editLink: false
lastUpdated: false
prev: false
next: false
---

<script setup lang="ts">
import { onMounted } from 'vue';
import { useData } from 'vitepress';

// Leva ao endereço novo também quando a página abre pelo roteador do site, sem recarregar.
const { params } = useData();
onMounted(() => location.replace(`/bibliotecas/${params.value.name}${location.hash}`));
</script>

# Esta página mudou de endereço

A biblioteca `{{ $params.old }}` agora se chama
<a :href="`/bibliotecas/${$params.name}`"><code>{{ $params.name }}</code></a>. Se a página não
abrir sozinha, siga o link.
