// Uma página de redirecionamento para cada endereço antigo de biblioteca (veja .vitepress/moved.ts).
import { movedLibraries } from '../.vitepress/moved';

export default {
    paths() {
        return Object.entries(movedLibraries).map(([old, name]) => ({ params: { old, name } }));
    },
};
