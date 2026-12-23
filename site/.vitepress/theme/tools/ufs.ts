// Os 26 estados e o Distrito Federal, com os seus nomes, para os seletores e os resultados das
// ferramentas. As bibliotecas trabalham só com as siglas.

export interface UfOption {
    uf: string;
    name: string;
}

export const UF_NAMES: Readonly<Record<string, string>> = {
    AC: 'Acre',
    AL: 'Alagoas',
    AM: 'Amazonas',
    AP: 'Amapá',
    BA: 'Bahia',
    CE: 'Ceará',
    DF: 'Distrito Federal',
    ES: 'Espírito Santo',
    GO: 'Goiás',
    MA: 'Maranhão',
    MG: 'Minas Gerais',
    MS: 'Mato Grosso do Sul',
    MT: 'Mato Grosso',
    PA: 'Pará',
    PB: 'Paraíba',
    PE: 'Pernambuco',
    PI: 'Piauí',
    PR: 'Paraná',
    RJ: 'Rio de Janeiro',
    RN: 'Rio Grande do Norte',
    RO: 'Rondônia',
    RR: 'Roraima',
    RS: 'Rio Grande do Sul',
    SC: 'Santa Catarina',
    SE: 'Sergipe',
    SP: 'São Paulo',
    TO: 'Tocantins',
};

/** As 27 opções, em ordem alfabética da sigla. */
export const UF_OPTIONS: readonly UfOption[] = Object.keys(UF_NAMES)
    .sort()
    .map((uf) => ({ uf, name: UF_NAMES[uf] as string }));

/** 'SP (São Paulo)', ou o valor como veio quando não é um estado. */
export function describeUf(uf: string | null): string {
    if (!uf) return '';
    const name = UF_NAMES[uf];
    return name ? `${uf} (${name})` : uf;
}
