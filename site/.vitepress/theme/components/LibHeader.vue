<script setup lang="ts">
import { computed } from 'vue';
import { languagesOf, requirements, type Language } from '../data/catalog';
import InstallTabs from './InstallTabs.vue';

// O cartão abaixo do título de uma página de biblioteca (os selos de status ficam no
// título): os nomes do pacote em cada registro, os requisitos, o código-fonte e o comando
// de instalação de cada linguagem em que o pacote existe.
const props = defineProps<{ name: string }>();

const languages = computed(() => languagesOf(props.name));
const has = (language: Language): boolean => languages.value.includes(language);

const managers = computed(() => [
    ...(has('ts') ? ['npm', 'pnpm', 'yarn', 'bun'] : []),
    ...(has('php') ? ['composer'] : []),
    ...(has('python') ? ['pip'] : []),
    ...(has('java') ? ['gradle'] : []),
]);

const registries = computed(() =>
    [
        {
            language: 'ts' as const,
            registry: 'npm',
            name: `@capibr/${props.name}`,
            href: `https://www.npmjs.com/package/@capibr/${props.name}`,
        },
        {
            language: 'php' as const,
            registry: 'Packagist',
            name: `capibr/${props.name}`,
            href: `https://packagist.org/packages/capibr/${props.name}`,
        },
        {
            language: 'python' as const,
            registry: 'PyPI',
            name: `capibr-${props.name}`,
            href: `https://pypi.org/project/capibr-${props.name}/`,
        },
        {
            language: 'java' as const,
            registry: 'Maven',
            name: `capibr-${props.name}`,
            href: `https://central.sonatype.com/artifact/io.github.capibr/capibr-${props.name}`,
        },
    ].filter((item) => has(item.language)),
);

const shortLabel: Record<Language, string> = {
    ts: 'TS',
    php: 'PHP',
    python: 'Python',
    java: 'Java',
};
const versions = computed(() =>
    languages.value.map((language) => ({
        language,
        label: shortLabel[language],
        // Só o número da versão: o nome da linguagem já está no rótulo.
        version: requirements[language].replace(/^\D+/, ''),
    })),
);

const source = computed(() => `https://github.com/capibr/br/tree/main/packages/js/${props.name}`);
</script>

<template>
    <div class="capi-libhead">
        <div class="capi-libhead-badges">
            <a
                v-for="item in registries"
                :key="item.registry"
                class="capi-pkg no-icon"
                :href="item.href"
                target="_blank"
                rel="noopener"
            >
                <span class="capi-pkg-reg">{{ item.registry }}</span>
                <span class="capi-pkg-name">{{ item.name }}</span>
            </a>
            <span v-for="item in versions" :key="item.language" class="capi-pkg is-plain">
                <span class="capi-pkg-reg">{{ item.label }}</span>
                <span class="capi-pkg-name">{{ item.version }}</span>
            </span>
            <a class="capi-pkg no-icon" :href="source" target="_blank" rel="noopener">
                <span class="capi-pkg-reg">Código</span>
                <span class="capi-pkg-name">capibr/br</span>
            </a>
        </div>
        <InstallTabs :pkg="props.name" :managers="managers" />
    </div>
</template>
