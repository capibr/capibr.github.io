/** O sentido da operação: `entry` (entrada, CFOP iniciado em 1, 2 ou 3) ou `exit` (saída, 5, 6 ou 7). */
export type CfopDirection = 'entry' | 'exit';

/**
 * O alcance da operação: `state` (dentro do estado, 1 e 5), `interstate` (com outro estado, 2 e
 * 6) ou `foreign` (com o exterior, 3 e 7).
 */
export type CfopScope = 'state' | 'interstate' | 'foreign';

/** O indicador `indComb` da Tabela de CFOP: 0 (não é CFOP de combustível), 1 ou 2. */
export type CfopFuelIndicator = 0 | 1 | 2;

/**
 * Um Código Fiscal de Operações e Prestações (CFOP) da Tabela de CFOP do Informe Técnico
 * 2023.002 do Portal da NF-e, com os indicadores da tabela em nomes em inglês.
 */
export interface CfopInfo {
    /** O código de quatro dígitos, como `'5102'`. */
    readonly code: string;
    /** O código com o ponto depois do primeiro dígito, como `'5.102'`. */
    readonly formatted: string;
    /** O título do CFOP, como a tabela o escreve. */
    readonly title: string;
    /** A descrição (nota explicativa) do CFOP, como a tabela a escreve. */
    readonly description: string;
    /** O início de vigência, `yyyy-mm-dd`. */
    readonly startDate: string;
    /** O último dia de vigência, `yyyy-mm-dd`, ou `null` quando o código não tem fim. */
    readonly endDate: string | null;
    /** Entrada (1, 2 e 3) ou saída (5, 6 e 7). */
    readonly direction: CfopDirection;
    /** Estadual (1 e 5), interestadual (2 e 6) ou com o exterior (3 e 7). */
    readonly scope: CfopScope;
    /** `indNFe`: o CFOP é aceito na NF-e (os CFOP só de serviço de comunicação ou de transporte não são). */
    readonly allowedInNfe: boolean;
    /** `indComunica`: CFOP de prestação de serviço de comunicação. */
    readonly communication: boolean;
    /** `indTransp`: CFOP de prestação de serviço de transporte ou ligado a ela. */
    readonly transport: boolean;
    /** `indDevol`: CFOP de devolução. */
    readonly goodsReturn: boolean;
    /** `indRetor`: CFOP de retorno (a volta do que saiu em remessa). */
    readonly shipmentReturn: boolean;
    /** `indAnula`: CFOP de anulação de valor. */
    readonly annulment: boolean;
    /** `indRemes`: CFOP de remessa. */
    readonly shipment: boolean;
    /** `indComb` diferente de 0: CFOP de combustível ou lubrificante. */
    readonly fuel: boolean;
    /** O valor de `indComb` como a tabela o traz (0, 1 ou 2). */
    readonly fuelIndicator: CfopFuelIndicator;
    /**
     * `indExcIBSCBS`: CFOP marcado para o contribuinte exclusivo do IBS e da CBS (o que não é
     * contribuinte do ICMS), como a tabela o traz.
     */
    readonly ibsCbsOnlyTaxpayer: boolean;
}
