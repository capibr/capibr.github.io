import { defineAsyncComponent } from 'vue';
import DefaultTheme from 'vitepress/theme-without-fonts';
import type { Theme } from 'vitepress';

// Self-hosted fonts (SIL Open Font License), in place of the Inter that the
// default theme would load. Only the subsets a page uses are downloaded.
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

        // Loaded on demand, so the libraries are only downloaded on the tools page.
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
        // One card (validator and generator) for each of the other documents.
        app.component(
            'DocTool',
            defineAsyncComponent(() => import('./components/DocTool.vue')),
        );
        app.component(
            'PixCodeBuilder',
            defineAsyncComponent(() => import('./components/PixCodeBuilder.vue')),
        );
        // The tools that are not documents: holidays, business days, words and DDDs.
        app.component(
            'FeriadosTool',
            defineAsyncComponent(() => import('./components/FeriadosTool.vue')),
        );
        app.component(
            'DiasUteisTool',
            defineAsyncComponent(() => import('./components/DiasUteisTool.vue')),
        );
        app.component(
            'ExtensoTool',
            defineAsyncComponent(() => import('./components/ExtensoTool.vue')),
        );
        app.component(
            'DddTool',
            defineAsyncComponent(() => import('./components/DddTool.vue')),
        );
        // Bank agency and account, and the test data generator.
        app.component(
            'ContaBancariaTool',
            defineAsyncComponent(() => import('./components/ContaBancariaTool.vue')),
        );
        app.component(
            'GeradorTool',
            defineAsyncComponent(() => import('./components/GeradorTool.vue')),
        );
    },
} satisfies Theme;
