// The 26 states and the Federal District, with their names, for the selects and
// the results of the tools. The libraries work with the abbreviations only.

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

/** The 27 options, in alphabetical order of the abbreviation. */
export const UF_OPTIONS: readonly UfOption[] = Object.keys(UF_NAMES)
    .sort()
    .map((uf) => ({ uf, name: UF_NAMES[uf] as string }));

/** 'SP (São Paulo)', or the value as it came when it is not a state. */
export function describeUf(uf: string | null): string {
    if (!uf) return '';
    const name = UF_NAMES[uf];
    return name ? `${uf} (${name})` : uf;
}
