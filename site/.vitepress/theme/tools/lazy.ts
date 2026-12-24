// Carrega a lógica de uma ferramenta (e a tabela do pacote que vem com ela) só quando o cartão
// chega perto da tela, ou quando a pessoa mexe nele antes disso. As tabelas de NCM, CFOP,
// municípios e bancos pesam centenas de kB e não precisam ser baixadas por quem não rola até elas.
import { onBeforeUnmount, onMounted, ref, shallowRef, type Ref, type ShallowRef } from 'vue';

export interface LazyModule<T> {
    /** O elemento observado: o cartão da ferramenta. */
    target: Ref<HTMLElement | null>;
    /** O módulo, depois de carregado. */
    module: ShallowRef<T | null>;
    /** `true` quando o carregamento falhou (sem rede, por exemplo). */
    failed: Ref<boolean>;
    /** Começa a carregar agora; chamar de novo não baixa duas vezes. */
    load: () => void;
}

export function useLazyModule<T>(loader: () => Promise<T>): LazyModule<T> {
    const target = ref<HTMLElement | null>(null);
    const module = shallowRef<T | null>(null);
    const failed = ref(false);
    let pending: Promise<void> | null = null;
    let observer: IntersectionObserver | null = null;

    function load(): void {
        if (pending !== null || module.value !== null) return;
        failed.value = false;
        pending = loader()
            .then((loaded) => {
                module.value = loaded;
            })
            .catch(() => {
                failed.value = true;
            })
            .finally(() => {
                pending = null;
            });
    }

    onMounted(() => {
        if (typeof IntersectionObserver === 'undefined' || target.value === null) {
            load();
            return;
        }
        observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    observer?.disconnect();
                    load();
                }
            },
            { rootMargin: '400px 0px' },
        );
        observer.observe(target.value);
    });

    onBeforeUnmount(() => observer?.disconnect());

    return { target, module, failed, load };
}
