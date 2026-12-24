/** Um item da Nomenclatura Comum do Mercosul, de qualquer nível da tabela. */
export interface NcmItem {
    /** O código só em dígitos, como `'01012100'` (de 2 a 8 dígitos, conforme o nível). */
    readonly code: string;
    /** O código com os pontos da tabela oficial, como `'0101.21.00'`. */
    readonly formatted: string;
    /** A descrição do item, como a tabela oficial a escreve, sem os travessões do recuo. */
    readonly description: string;
}

/** Um item da tabela vigente, com a data de início da vigência e os itens acima dele. */
export interface NcmInfo extends NcmItem {
    /** O início da vigência do item na tabela atual, `yyyy-mm-dd`. */
    readonly startDate: string;
    /**
     * Os itens acima deste na tabela, do capítulo (2 dígitos) ao item imediatamente acima:
     * posição (4), subposições (5 e 6) e item (7), quando existem. Um capítulo dá `[]`.
     */
    readonly hierarchy: readonly NcmItem[];
}
