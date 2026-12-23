// What the home page and the library headers show about each package. The
// catalog page (bibliotecas/index.md) is still the full list; keep both in step
// when a package changes status.

export type Status = 'prerelease' | 'published' | 'soon';

export interface Library {
    /** Package name, as in @capibr/<name> and capibr/<name>. */
    name: string;
    /** Short label for the document chips, e.g. 'CPF'. */
    label: string;
    /** One line on what it does. */
    summary: string;
    status: Status;
    /** Page on this site, when there is one. */
    link?: string;
    /** True when the package also has a Python version (capibr-<name> on PyPI). */
    python?: boolean;
}

export const libraries: Library[] = [
    {
        name: 'cpf',
        label: 'CPF',
        summary: 'Valida, formata e gera CPF, com a região fiscal.',
        status: 'prerelease',
        link: '/bibliotecas/cpf',
        python: true,
    },
    {
        name: 'cnpj',
        label: 'CNPJ',
        summary: 'CNPJ numérico e alfanumérico, com matriz ou filial.',
        status: 'prerelease',
        link: '/bibliotecas/cnpj',
        python: true,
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
        name: 'placa',
        label: 'Placa',
        summary: 'Placa Mercosul e antiga, com o padrão detectado.',
        status: 'prerelease',
        link: '/bibliotecas/placa',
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
        name: 'cartao',
        label: 'Cartão',
        summary: 'Número de cartão pelo Luhn, com a bandeira (Elo e Hipercard também).',
        status: 'prerelease',
        link: '/bibliotecas/cartao',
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
        name: 'telefone',
        label: 'Telefone',
        summary: 'Fixo, celular, 0800 e códigos curtos, pelas regras da Anatel.',
        status: 'prerelease',
        link: '/bibliotecas/telefone',
    },
    {
        name: 'ddd',
        label: 'DDD',
        summary: 'Os 67 DDDs em vigor, com o estado e municípios de cada um.',
        status: 'prerelease',
        link: '/bibliotecas/ddd',
    },
    {
        name: 'feriados',
        label: 'Feriados',
        summary: 'Feriados nacionais e estaduais e pontos facultativos, de 1950 a 9999.',
        status: 'prerelease',
        link: '/bibliotecas/feriados',
    },
    {
        name: 'dias-uteis',
        label: 'Dias úteis',
        summary: 'Soma e conta dias úteis, com os feriados do estado.',
        status: 'prerelease',
        link: '/bibliotecas/dias-uteis',
    },
    {
        name: 'extenso',
        label: 'Por extenso',
        summary: 'Números, valores em reais e ordinais por extenso.',
        status: 'prerelease',
        link: '/bibliotecas/extenso',
    },
    {
        name: 'conta-bancaria',
        label: 'Agência e conta',
        summary: 'Dígitos de agência e conta do BB, Santander, Bradesco e Itaú.',
        status: 'prerelease',
        link: '/bibliotecas/conta-bancaria',
    },
    {
        name: 'gerador',
        label: 'Gerador',
        summary: 'Pessoa, empresa, veículo e cartão falsos e coerentes, para testes.',
        status: 'prerelease',
        link: '/bibliotecas/gerador',
    },
    {
        name: 'core',
        label: 'core',
        summary: 'A base comum: códigos de motivo, resultado e classe base.',
        status: 'prerelease',
        link: '/bibliotecas/core',
        python: true,
    },
];

/** Documents on the roadmap, in the order of the catalog page. */
export const upcoming: string[] = ['Bancos', 'NCM', 'CFOP'];

export const statusLabel: Record<Status, string> = {
    prerelease: 'Pré-lançamento',
    published: 'Publicada',
    soon: 'Em breve',
};

/** Requirements shown in the library headers. */
export const requirements = { node: 'Node.js 22+', php: 'PHP 8.3+', python: 'Python 3.10+' };

/** Whether the package `name` also has a Python version. */
export function hasPython(name: string): boolean {
    return libraries.some((lib) => lib.name === name && lib.python === true);
}
