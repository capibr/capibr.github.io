<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import CopyButton from './CopyButton.vue';

// O comando de instalação de um pacote, com uma aba por gerenciador. As abas seguem o
// padrão de abas do WAI-ARIA (as setas passam de uma para outra). Passe na lista só os
// gerenciadores das linguagens em que o pacote existe.
const props = withDefaults(defineProps<{ pkg: string; managers?: string[] }>(), {
    managers: () => ['npm', 'pnpm', 'yarn', 'bun', 'composer'],
});

const commands: Record<string, (name: string) => string> = {
    npm: (name) => `npm install @capibr/${name}`,
    pnpm: (name) => `pnpm add @capibr/${name}`,
    yarn: (name) => `yarn add @capibr/${name}`,
    bun: (name) => `bun add @capibr/${name}`,
    composer: (name) => `composer require capibr/${name}`,
    pip: (name) => `pip install capibr-${name}`,
    gradle: (name) => `implementation("io.github.capibr:capibr-${name}:0.1.0")`,
};

// O Gradle não é um comando de terminal: a linha vai no build.gradle.kts, sem o prompt.
const withoutPrompt = new Set(['gradle']);

const active = ref(props.managers[0]);
const command = computed(() => commands[active.value](props.pkg));
// O useId dá o mesmo id no servidor e no navegador.
const uid = `install-${props.pkg}-${useId()}`;
const tabs = ref<HTMLButtonElement[]>([]);

function onKey(event: KeyboardEvent, index: number): void {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + props.managers.length) % props.managers.length;
    active.value = props.managers[next];
    tabs.value[next]?.focus();
}
</script>

<template>
    <div class="capi-install">
        <div class="capi-install-tabs" role="tablist" aria-label="Gerenciador de pacotes">
            <button
                v-for="(manager, i) in props.managers"
                :id="`${uid}-tab-${manager}`"
                :key="manager"
                ref="tabs"
                type="button"
                role="tab"
                :aria-selected="active === manager"
                :aria-controls="`${uid}-panel`"
                :tabindex="active === manager ? 0 : -1"
                @click="active = manager"
                @keydown="onKey($event, i)"
            >
                {{ manager }}
            </button>
        </div>
        <div
            :id="`${uid}-panel`"
            class="capi-install-line"
            role="tabpanel"
            :aria-labelledby="`${uid}-tab-${active}`"
        >
            <span v-if="!withoutPrompt.has(active)" class="capi-install-prompt" aria-hidden="true"
                >$</span
            >
            <code>{{ command }}</code>
            <CopyButton :text="command" compact label="Copiar o comando" />
        </div>
    </div>
</template>
