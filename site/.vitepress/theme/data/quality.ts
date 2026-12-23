// Numbers for the quality section of the home page, taken from capibr/br on
// 2026-12-23 (commit 7211c9a). Update them when the spec or the CI gates change.
//   spec cases:  spec/*.json, entries in "cases" (plus "stateCases" for IE,
//                "buildCases" for pix-copia-e-cola, "byUf" for DDD and
//                "sequences" and "errors" for gerador)
//   coverage:    vitest.config.ts thresholds in every JS package (100), and
//                fail_under in pyproject.toml of every Python package (100)
//   mutation:    infection.json5 minMsi in every PHP package (100), and
//                scripts/mutation.sh of the Python packages (every mutant killed)
//   third-party dependencies: none in "dependencies" or "require"

export interface SpecCount {
    doc: string;
    cases: number;
    link: string;
}

export const specCases: SpecCount[] = [
    { doc: 'IE', cases: 453, link: '/bibliotecas/ie' },
    { doc: 'Telefone', cases: 227, link: '/bibliotecas/telefone' },
    { doc: 'DDD', cases: 157, link: '/bibliotecas/ddd' },
    { doc: 'Gerador', cases: 140, link: '/bibliotecas/gerador' },
    { doc: 'Copia e cola', cases: 97, link: '/bibliotecas/pix-copia-e-cola' },
    { doc: 'Extenso', cases: 79, link: '/bibliotecas/extenso' },
    { doc: 'Boleto', cases: 64, link: '/bibliotecas/boleto' },
    { doc: 'Feriados', cases: 60, link: '/bibliotecas/feriados' },
    { doc: 'Dias úteis', cases: 57, link: '/bibliotecas/dias-uteis' },
    { doc: 'Conta', cases: 49, link: '/bibliotecas/conta-bancaria' },
    { doc: 'CNPJ', cases: 53, link: '/bibliotecas/cnpj' },
    { doc: 'Chave NF-e', cases: 53, link: '/bibliotecas/chave-nfe' },
    { doc: 'PIX', cases: 52, link: '/bibliotecas/pix' },
    { doc: 'CNH', cases: 50, link: '/bibliotecas/cnh' },
    { doc: 'Título', cases: 48, link: '/bibliotecas/titulo-eleitor' },
    { doc: 'Placa', cases: 43, link: '/bibliotecas/placa' },
    { doc: 'RG', cases: 43, link: '/bibliotecas/rg' },
    { doc: 'CPF', cases: 42, link: '/bibliotecas/cpf' },
    { doc: 'CNS', cases: 40, link: '/bibliotecas/cns' },
    { doc: 'CEP', cases: 37, link: '/bibliotecas/cep' },
    { doc: 'PIS', cases: 36, link: '/bibliotecas/pis' },
    { doc: 'RENAVAM', cases: 35, link: '/bibliotecas/renavam' },
    { doc: 'Cartão', cases: 33, link: '/bibliotecas/cartao' },
    { doc: 'Certidão', cases: 33, link: '/bibliotecas/certidao' },
];

export const totalSpecCases = specCases.reduce((sum, item) => sum + item.cases, 0);

export interface Gate {
    value: string;
    label: string;
    detail: string;
}

export const gates: Gate[] = [
    {
        value: '100%',
        label: 'de cobertura',
        detail: 'Linhas, branches, funções e statements, nos 53 pacotes (25 em TypeScript, 25 em PHP e 3 em Python). O CI falha abaixo disso.',
    },
    {
        value: '100%',
        label: 'dos mutantes mortos',
        detail: 'O Infection altera o código PHP de propósito e exige que todo mutante seja pego. O Stryker faz o mesmo no TypeScript, e o mutmut no Python.',
    },
    {
        value: String(totalSpecCases),
        label: 'casos no spec',
        detail: 'Arquivos JSON que as linguagens leem e precisam passar, caso a caso.',
    },
    {
        value: '0',
        label: 'dependências de terceiros',
        detail: 'Cada pacote depende só de outros pacotes Capibr. Nada mais entra na sua árvore.',
    },
];
