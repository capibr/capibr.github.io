// O que a home e os cabeçalhos das bibliotecas mostram de cada pacote. A página do
// catálogo (bibliotecas/index.md) continua sendo a lista completa; mantenha as duas
// iguais quando um pacote mudar de status.

export type Status = 'prerelease' | 'published' | 'soon';

/** As linguagens em que um pacote existe. */
export type Language = 'ts' | 'php' | 'python' | 'java';

export interface Library {
    /** Nome do pacote, como em @capibr/<nome> e capibr/<nome>. */
    name: string;
    /** Rótulo curto para os chips de documentos, como 'CPF'. */
    label: string;
    /** Uma linha sobre o que o pacote faz. */
    summary: string;
    status: Status;
    /** Página neste site, quando existe. */
    link?: string;
    /** As linguagens do pacote; sem o campo, as quatro. */
    languages?: Language[];
    /** True para as ferramentas (CLI e Faker), que não são um documento. */
    tool?: boolean;
}

/** As quatro linguagens, na ordem em que o site as mostra. */
export const allLanguages: Language[] = ['ts', 'php', 'python', 'java'];

export const languageLabel: Record<Language, string> = {
    ts: 'TypeScript',
    php: 'PHP',
    python: 'Python',
    java: 'Java',
};

export const libraries: Library[] = [
    {
        name: 'cpf',
        label: 'CPF',
        summary: 'Valida, formata e gera CPF, com a região fiscal.',
        status: 'prerelease',
        link: '/bibliotecas/cpf',
    },
    {
        name: 'cnpj',
        label: 'CNPJ',
        summary: 'CNPJ numérico e alfanumérico, com matriz ou filial.',
        status: 'prerelease',
        link: '/bibliotecas/cnpj',
    },
    {
        name: 'ie',
        label: 'IE',
        summary: 'Inscrição Estadual dos 27 estados, com a regra de cada UF.',
        status: 'prerelease',
        link: '/bibliotecas/ie',
    },
    {
        name: 'pix',
        label: 'PIX',
        summary: 'Chaves PIX dos cinco tipos, com o tipo detectado.',
        status: 'prerelease',
        link: '/bibliotecas/pix',
    },
    {
        name: 'cnh',
        label: 'CNH',
        summary: 'Número de registro da CNH, com os dois dígitos verificadores.',
        status: 'prerelease',
        link: '/bibliotecas/cnh',
    },
    {
        name: 'renavam',
        label: 'RENAVAM',
        summary: 'RENAVAM de 11 dígitos, com o dígito verificador.',
        status: 'prerelease',
        link: '/bibliotecas/renavam',
    },
    {
        name: 'license-plate',
        label: 'Placa',
        summary: 'Placa Mercosul e antiga, com o padrão detectado.',
        status: 'prerelease',
        link: '/bibliotecas/license-plate',
    },
    {
        name: 'titulo-eleitor',
        label: 'Título de eleitor',
        summary: 'Título de eleitor, com o código do estado de 01 a 28.',
        status: 'prerelease',
        link: '/bibliotecas/titulo-eleitor',
    },
    {
        name: 'certidao',
        label: 'Certidão',
        summary: 'Matrícula das certidões de nascimento, casamento e óbito.',
        status: 'prerelease',
        link: '/bibliotecas/certidao',
    },
    {
        name: 'pis',
        label: 'PIS',
        summary: 'PIS, PASEP, NIS e NIT, com máscara e geração.',
        status: 'prerelease',
        link: '/bibliotecas/pis',
    },
    {
        name: 'cns',
        label: 'CNS',
        summary: 'Cartão Nacional de Saúde, definitivo ou provisório.',
        status: 'prerelease',
        link: '/bibliotecas/cns',
    },
    {
        name: 'payment-card',
        label: 'Cartão',
        summary: 'Número de cartão pelo Luhn, com a bandeira (Elo e Hipercard também).',
        status: 'prerelease',
        link: '/bibliotecas/payment-card',
    },
    {
        name: 'cep',
        label: 'CEP',
        summary: 'CEP com máscara e geração, sem consultar nenhum serviço.',
        status: 'prerelease',
        link: '/bibliotecas/cep',
    },
    {
        name: 'rg',
        label: 'RG',
        summary: 'RG pelo formato e a CIN pelo CPF, com o estado emissor.',
        status: 'prerelease',
        link: '/bibliotecas/rg',
    },
    {
        name: 'boleto',
        label: 'Boleto',
        summary: 'Linha digitável e código de barras, com banco, vencimento e valor.',
        status: 'prerelease',
        link: '/bibliotecas/boleto',
    },
    {
        name: 'pix-copia-e-cola',
        label: 'Pix copia e cola',
        summary: 'Lê, valida e monta o BR Code do Pix, com o CRC conferido.',
        status: 'prerelease',
        link: '/bibliotecas/pix-copia-e-cola',
    },
    {
        name: 'chave-nfe',
        label: 'Chave NF-e',
        summary: 'Chave de acesso de 44 posições de NF-e, NFC-e, CT-e, MDF-e e outros.',
        status: 'prerelease',
        link: '/bibliotecas/chave-nfe',
    },
    {
        name: 'phone',
        label: 'Telefone',
        summary: 'Fixo, celular, 0800 e códigos curtos, pelas regras da Anatel.',
        status: 'prerelease',
        link: '/bibliotecas/phone',
    },
    {
        name: 'ddd',
        label: 'DDD',
        summary: 'Os 67 DDDs em vigor, com o estado e municípios de cada um.',
        status: 'prerelease',
        link: '/bibliotecas/ddd',
    },
    {
        name: 'holidays',
        label: 'Feriados',
        summary: 'Feriados nacionais e estaduais e pontos facultativos, de 1950 a 9999.',
        status: 'prerelease',
        link: '/bibliotecas/holidays',
    },
    {
        name: 'business-days',
        label: 'Dias úteis',
        summary: 'Soma e conta dias úteis, com os feriados do estado.',
        status: 'prerelease',
        link: '/bibliotecas/business-days',
    },
    {
        name: 'number-to-words',
        label: 'Por extenso',
        summary: 'Números, valores em reais e ordinais por extenso.',
        status: 'prerelease',
        link: '/bibliotecas/number-to-words',
    },
    {
        name: 'bank-account',
        label: 'Agência e conta',
        summary: 'Dígitos de agência e conta do BB, Santander, Bradesco e Itaú.',
        status: 'prerelease',
        link: '/bibliotecas/bank-account',
    },
    {
        name: 'banks',
        label: 'Bancos',
        summary: 'Os 473 participantes do STR, pelo código COMPE ou pelo ISPB.',
        status: 'prerelease',
        link: '/bibliotecas/banks',
    },
    {
        name: 'ncm',
        label: 'NCM',
        summary: 'A tabela NCM vigente, com a hierarquia, a busca e as vigências desde 2022.',
        status: 'prerelease',
        link: '/bibliotecas/ncm',
    },
    {
        name: 'cfop',
        label: 'CFOP',
        summary: 'Os 619 CFOP da tabela oficial, com vigência, indicadores e busca.',
        status: 'prerelease',
        link: '/bibliotecas/cfop',
    },
    {
        name: 'ibge',
        label: 'IBGE',
        summary: 'As 27 UFs e os 5.571 municípios da DTB, com o dígito do código e a busca.',
        status: 'prerelease',
        link: '/bibliotecas/ibge',
    },
    {
        name: 'fake-data',
        label: 'Gerador',
        summary: 'Pessoa, empresa, veículo e cartão falsos e coerentes, para testes.',
        status: 'prerelease',
        link: '/bibliotecas/fake-data',
    },
    {
        name: 'faker',
        label: 'Faker',
        summary: 'Plugin do Faker com os documentos daqui, reproduzível pela semente do Faker.',
        status: 'prerelease',
        link: '/bibliotecas/faker',
        languages: ['ts', 'php'],
        tool: true,
    },
    {
        name: 'cli',
        label: 'CLI',
        summary: 'A linha de comando capibr: valida, formata e gera documentos, offline.',
        status: 'prerelease',
        link: '/bibliotecas/cli',
        languages: ['ts'],
        tool: true,
    },
    {
        name: 'core',
        label: 'core',
        summary: 'A base comum: códigos de motivo, resultado e classe base.',
        status: 'prerelease',
        link: '/bibliotecas/core',
    },
];

/** Documentos do roteiro, na ordem da página do catálogo (vazio quando todos têm código pronto). */
export const upcoming: string[] = [];

export const statusLabel: Record<Status, string> = {
    prerelease: 'Pré-lançamento',
    published: 'Publicada',
    soon: 'Em breve',
};

/** Requisitos mostrados nos cabeçalhos das bibliotecas. */
export const requirements: Record<Language, string> = {
    ts: 'Node.js 22+',
    php: 'PHP 8.3+',
    python: 'Python 3.10+',
    java: 'Java 17+',
};

/** As linguagens do pacote `name` (as quatro, quando ele não está no catálogo). */
export function languagesOf(name: string): Language[] {
    return libraries.find((lib) => lib.name === name)?.languages ?? allLanguages;
}
