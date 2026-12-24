/** As cinco grandes regiões do Brasil, com os nomes que o IBGE usa. */
export type Region = 'Norte' | 'Nordeste' | 'Sudeste' | 'Sul' | 'Centro-Oeste';

/** Uma unidade da federação: um dos 26 estados ou o Distrito Federal. */
export interface StateInfo {
    /** O código IBGE de dois dígitos, de 11 (RO) a 53 (DF). */
    readonly code: number;
    /** A sigla, como `'MT'`. */
    readonly uf: string;
    /** O nome, como `'Mato Grosso'`. */
    readonly name: string;
    /** A grande região, como `'Centro-Oeste'`. */
    readonly region: Region;
}

/** Um município da Divisão Territorial Brasileira do IBGE. */
export interface Municipality {
    /** O código IBGE de sete dígitos: os dois da UF, cinco do município e o verificador. */
    readonly code: number;
    /** O nome, como o IBGE o escreve, como `"Alta Floresta D'Oeste"`. */
    readonly name: string;
    /** A sigla da UF, como `'RO'`. */
    readonly uf: string;
    /** O código de quatro dígitos da região geográfica intermediária. */
    readonly intermediateRegionCode: number;
    /** O nome da região geográfica intermediária. */
    readonly intermediateRegionName: string;
    /** O código de seis dígitos da região geográfica imediata. */
    readonly immediateRegionCode: number;
    /** O nome da região geográfica imediata. */
    readonly immediateRegionName: string;
}
