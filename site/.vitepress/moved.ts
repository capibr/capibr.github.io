// As páginas de bibliotecas que mudaram de endereço quando os pacotes ganharam nomes em inglês
// (o nome antigo à esquerda, o novo à direita). Cada endereço antigo continua existindo como uma
// página curta que leva ao novo (bibliotecas/[old].md), para não quebrar links e buscas.
export const movedLibraries: Readonly<Record<string, string>> = {
    feriados: 'holidays',
    'dias-uteis': 'business-days',
    extenso: 'number-to-words',
    gerador: 'fake-data',
    'conta-bancaria': 'bank-account',
    cartao: 'payment-card',
    telefone: 'phone',
    placa: 'license-plate',
};
