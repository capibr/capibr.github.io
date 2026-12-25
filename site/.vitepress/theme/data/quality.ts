// Números da seção de qualidade da home, tirados do capibr/br em 2026-12-24 (branch
// integration/batch-2027-01, commit c01d00d) e conferidos de novo em 2026-12-25 no commit
// 8413401 do mesmo branch, que já traz banks, ibge, ncm e cfop. Atualize quando o spec ou as
// barreiras do CI mudarem.
//   casos do spec: spec/*.json, itens em "cases" (mais "stateCases" na IE,
//                  "buildCases" no pix-copia-e-cola, "byUf" no DDD e "sequences" e
//                  "errors" no fake-data); nas tabelas, as listas de casos de cada função
//                  ("codeCases" e "ispbCases" em banks, "findState" a "searchMunicipalities"
//                  em ibge, "format" a "dateErrors" em ncm e "find" a "search" em cfop), sem
//                  as cópias da tabela ("states" em ibge, "codes" em cfop).
//   cobertura:     limites do vitest.config.ts em todo pacote JS (100), fail_under do
//                  pyproject.toml em todo pacote Python (100) e o JaCoCo do pom.xml do
//                  Java (100% de linhas, branches e métodos)
//   mutação:       minMsi do infection.json5 em todo pacote PHP (100), o PIT do Java
//                  (mutationThreshold 100) e o scripts/mutation.sh dos pacotes Python
//                  (todo mutante morto)
//   dependências de terceiros: nenhuma em "dependencies", "require" ou no pom.xml

export interface SpecCount {
    doc: string;
    cases: number;
    link: string;
}

export const specCases: SpecCount[] = [
    { doc: 'IE', cases: 474, link: '/bibliotecas/ie' },
    { doc: 'IBGE', cases: 234, link: '/bibliotecas/ibge' },
    { doc: 'Telefone', cases: 227, link: '/bibliotecas/phone' },
    { doc: 'DDD', cases: 172, link: '/bibliotecas/ddd' },
    { doc: 'Gerador', cases: 157, link: '/bibliotecas/fake-data' },
    { doc: 'NCM', cases: 132, link: '/bibliotecas/ncm' },
    { doc: 'CFOP', cases: 127, link: '/bibliotecas/cfop' },
    { doc: 'Copia e cola', cases: 97, link: '/bibliotecas/pix-copia-e-cola' },
    { doc: 'Dias úteis', cases: 80, link: '/bibliotecas/business-days' },
    { doc: 'Extenso', cases: 79, link: '/bibliotecas/number-to-words' },
    { doc: 'Bancos', cases: 76, link: '/bibliotecas/banks' },
    { doc: 'Feriados', cases: 75, link: '/bibliotecas/holidays' },
    { doc: 'Boleto', cases: 71, link: '/bibliotecas/boleto' },
    { doc: 'RG', cases: 58, link: '/bibliotecas/rg' },
    { doc: 'CNPJ', cases: 53, link: '/bibliotecas/cnpj' },
    { doc: 'Chave NF-e', cases: 53, link: '/bibliotecas/chave-nfe' },
    { doc: 'Pix', cases: 52, link: '/bibliotecas/pix' },
    { doc: 'CNH', cases: 50, link: '/bibliotecas/cnh' },
    { doc: 'Conta', cases: 49, link: '/bibliotecas/bank-account' },
    { doc: 'Título', cases: 48, link: '/bibliotecas/titulo-eleitor' },
    { doc: 'Placa', cases: 43, link: '/bibliotecas/license-plate' },
    { doc: 'CPF', cases: 42, link: '/bibliotecas/cpf' },
    { doc: 'CNS', cases: 40, link: '/bibliotecas/cns' },
    { doc: 'CEP', cases: 37, link: '/bibliotecas/cep' },
    { doc: 'PIS', cases: 36, link: '/bibliotecas/pis' },
    { doc: 'RENAVAM', cases: 35, link: '/bibliotecas/renavam' },
    { doc: 'Cartão', cases: 33, link: '/bibliotecas/payment-card' },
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
        detail: 'Linhas e branches, nos 119 pacotes: 31 em TypeScript (os 29 de documentos, tabelas e utilidades, a CLI e o Faker), 30 em PHP, 29 em Python e 29 em Java. O CI falha abaixo disso.',
    },
    {
        value: '100%',
        label: 'dos mutantes mortos',
        detail: 'O Infection altera o código PHP de propósito e exige que todo mutante seja pego. O PIT faz o mesmo no Java, o Stryker no TypeScript e o mutmut no Python.',
    },
    {
        value: String(totalSpecCases),
        label: 'casos no spec',
        detail: 'Arquivos JSON que as quatro linguagens leem e precisam passar, caso a caso.',
    },
    {
        value: '0',
        label: 'dependências de terceiros',
        detail: 'Cada pacote depende só de outros pacotes Capibr. Nada mais entra na sua árvore.',
    },
];
