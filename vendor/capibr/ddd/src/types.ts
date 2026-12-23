/** One Código Nacional (DDD) of Anatel's numbering plan. */
export interface DddInfo {
    /** The two-digit code, e.g. `'11'`. */
    readonly ddd: string;
    /** The state (UF) the code belongs to, e.g. `'SP'`. */
    readonly uf: string;
    /**
     * Every state with a municipality under the code in Anatel's table. Usually just
     * `uf`; `'61'` also covers municipalities of Goiás around Brasília.
     */
    readonly ufs: readonly string[];
    /**
     * Municipalities under the code, as read in Anatel's tables: the state capital first
     * when the code covers it, then other large or regional seats. Not a full list.
     */
    readonly cities: readonly string[];
}
