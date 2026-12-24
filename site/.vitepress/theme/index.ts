import { defineAsyncComponent } from 'vue';
import DefaultTheme from 'vitepress/theme-without-fonts';
import type { Theme } from 'vitepress';

// Fontes servidas pelo próprio site (licença SIL Open Font), no lugar da Inter que o tema padrão
// carregaria. Só os subconjuntos que a página usa são baixados.
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/home.css';
import './custom.css';

import Layout from './Layout.vue';
import LibHeader from './components/LibHeader.vue';
import HomeHero from './components/home/HomeHero.vue';
import DocStrip from './components/home/DocStrip.vue';
import HomeBento from './components/home/HomeBento.vue';
import HomeCatalog from './components/home/HomeCatalog.vue';
import HomeQuality from './components/home/HomeQuality.vue';

export default {
    extends: DefaultTheme,
    Layout,
    enhanceApp({ app }) {
        app.component('HomeHero', HomeHero);
        app.component('DocStrip', DocStrip);
        app.component('HomeBento', HomeBento);
        app.component('HomeCatalog', HomeCatalog);
        app.component('HomeQuality', HomeQuality);
        app.component('LibHeader', LibHeader);

        // Carregados sob demanda, para as bibliotecas só serem baixadas na página das ferramentas.
        app.component(
            'CpfValidator',
            defineAsyncComponent(() => import('./components/CpfValidator.vue')),
        );
        app.component(
            'CpfGenerator',
            defineAsyncComponent(() => import('./components/CpfGenerator.vue')),
        );
        app.component(
            'CnpjValidator',
            defineAsyncComponent(() => import('./components/CnpjValidator.vue')),
        );
        app.component(
            'CnpjGenerator',
            defineAsyncComponent(() => import('./components/CnpjGenerator.vue')),
        );
        app.component(
            'PixValidator',
            defineAsyncComponent(() => import('./components/PixValidator.vue')),
        );
        app.component(
            'IeValidator',
            defineAsyncComponent(() => import('./components/IeValidator.vue')),
        );
        app.component(
            'IeGenerator',
            defineAsyncComponent(() => import('./components/IeGenerator.vue')),
        );
        // Um cartão (validador e gerador) para cada um dos outros documentos.
        app.component(
            'DocTool',
            defineAsyncComponent(() => import('./components/DocTool.vue')),
        );
        app.component(
            'PixCodeBuilder',
            defineAsyncComponent(() => import('./components/PixCodeBuilder.vue')),
        );
        // As ferramentas que não são documentos: feriados, dias úteis, por extenso e DDDs.
        app.component(
            'HolidaysTool',
            defineAsyncComponent(() => import('./components/HolidaysTool.vue')),
        );
        app.component(
            'BusinessDaysTool',
            defineAsyncComponent(() => import('./components/BusinessDaysTool.vue')),
        );
        app.component(
            'NumberToWordsTool',
            defineAsyncComponent(() => import('./components/NumberToWordsTool.vue')),
        );
        app.component(
            'DddTool',
            defineAsyncComponent(() => import('./components/DddTool.vue')),
        );
        // Agência e conta bancária, e o gerador de dados de teste.
        app.component(
            'BankAccountTool',
            defineAsyncComponent(() => import('./components/BankAccountTool.vue')),
        );
        app.component(
            'FakeDataTool',
            defineAsyncComponent(() => import('./components/FakeDataTool.vue')),
        );
        // Bancos, estados e municípios, NCM e CFOP: cada uma baixa a tabela do pacote só quando o
        // cartão aparece na tela (tools/lazy.ts).
        app.component(
            'BanksTool',
            defineAsyncComponent(() => import('./components/BanksTool.vue')),
        );
        app.component(
            'IbgeTool',
            defineAsyncComponent(() => import('./components/IbgeTool.vue')),
        );
        app.component(
            'NcmTool',
            defineAsyncComponent(() => import('./components/NcmTool.vue')),
        );
        app.component(
            'CfopTool',
            defineAsyncComponent(() => import('./components/CfopTool.vue')),
        );
    },
} satisfies Theme;
