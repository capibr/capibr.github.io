/** Um Código Nacional (DDD) do plano de numeração da Anatel. */
export interface DddInfo {
    /** O código de dois dígitos, como `'11'`. */
    readonly ddd: string;
    /** O estado (UF) a que o código pertence, como `'SP'`. */
    readonly uf: string;
    /**
     * Todos os estados com algum município sob o código na tabela da Anatel. Em geral só `uf`;
     * o `'61'` também cobre municípios de Goiás em volta de Brasília.
     */
    readonly ufs: readonly string[];
    /**
     * Municípios sob o código, como lidos nas tabelas da Anatel: a capital do estado primeiro,
     * quando o código a cobre, depois outras cidades grandes ou polos regionais. Não é uma lista
     * completa.
     */
    readonly cities: readonly string[];
}
