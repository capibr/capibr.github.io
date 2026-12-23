import { computed, type ComputedRef } from 'vue';
import { useData, withBase } from 'vitepress';

// A mascote é o que for o logo do site (themeConfig.logo, public/logo.svg), então uma mascote nova
// só precisa de um logo.svg e de favicons novos: todo lugar que mostra a Capi lê daqui.
export function useMascot(): ComputedRef<{ src: string; alt: string }> {
    const { theme } = useData();
    return computed(() => {
        const logo = theme.value.logo as string | { src: string; alt?: string } | undefined;
        const src = typeof logo === 'string' ? logo : (logo?.src ?? '/logo.svg');
        const alt = typeof logo === 'object' && logo?.alt ? logo.alt : 'Mascote do Capibr';
        return { src: withBase(src), alt };
    });
}
