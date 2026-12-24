---
description: O que é o Capibr, quem é a Capi, o roteiro em fases, a licença e como contribuir.
---

# Sobre o Capibr

O Capibr é uma organização de código aberto com **ferramentas para o que só existe no Brasil**: CPF,
CNPJ, Inscrição Estadual, PIX, boleto, agência e conta, CEP, telefone, feriados, dias úteis, valores
por extenso, dados de teste e outras coisas que toda empresa brasileira precisa tratar e que todo
projeto acaba reescrevendo do zero, cada um de um jeito.

A ideia é simples: uma biblioteca pequena por assunto, sem dependências, com a mesma API em
várias linguagens e testada a ponto de você não precisar pensar nela.

## Por que mais uma biblioteca de CPF?

Porque quase todas as que existem resolvem só uma parte:

- funcionam numa linguagem só, e o back-end em PHP e o front-end em TypeScript discordam sobre o
  mesmo número;
- dizem só "inválido", sem dizer por quê, e você não consegue mostrar uma mensagem útil;
- trazem dependências para fazer uma conta de módulo 11;
- ficam paradas quando a regra muda, como no CNPJ alfanumérico.

No Capibr, cada resposta vem com um [código de motivo](/bibliotecas/core#codigos-de-motivo)
estável, as linguagens passam pelos mesmos [casos de teste](/spec) e uma regra nova entra
primeiro nos casos e depois em todas as linguagens.

## A Capi

<img src="/logo.svg" alt="Capi, a capivara do Capibr, com uma folha verde e um sinal de certo na cabeça" width="160" height="160" class="capi-portrait" />

A mascote é a **Capi**, uma capivara. Capivara é o bicho mais brasileiro que existe: calma,
sociável, se dá bem com todo mundo e não se estressa com nada. É o que a gente quer de uma
biblioteca de validação. A folha na cabeça tem um sinal de certo, porque o trabalho dela é dizer
se o documento está certo, e o nome junta **capi**vara com **br**.

## Qualidade

Toda biblioteca do Capibr segue as mesmas regras, conferidas no CI a cada pull request:

- **Mesmo comportamento em todas as linguagens.** Uma mudança no TypeScript vai para o PHP, o
  Python e o Java, e as quatro passam pelos casos do [spec](/spec).
- **100% de cobertura** de linhas e branches nas quatro linguagens. Nenhum limite é baixado e
  nenhum arquivo é excluído para o CI ficar verde.
- **Teste de mutação.** O Stryker (TypeScript), o Infection (PHP), o mutmut (Python) e o PIT
  (Java) alteram o código de propósito e conferem se algum teste falha. No PHP, no Python e no
  Java todo mutante precisa ser pego; no TypeScript, o CI barra abaixo de 90%.
- **Tipos e análise estática.** TypeScript `strict` com `exactOptionalPropertyTypes`, PHPStan
  nível 9, mypy `strict` com Ruff no Python e Error Prone com todo aviso como erro no Java.
- **Zero dependências de produção.** Ferramentas de desenvolvimento ficam em
  `devDependencies`, `require-dev`, nos extras de desenvolvimento do Python e no escopo de teste do
  Maven.
- **Versionamento semântico.** Uma regra do governo que só passa a aceitar mais entradas é uma
  versão menor; uma que recusa entradas aceitas antes é uma versão maior.

## Roteiro

O roteiro é por fases, e cada fase só termina quando os pacotes estão publicados nas linguagens
da fase, com a documentação neste site.

| Fase | O que entra                                                                                                                                                                                | Situação                                                                                     |
| :--: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
|  1   | A base: organização, [spec](/spec), este site, `core` e `cpf` em TypeScript e PHP.                                                                                                         | Em andamento: código pronto, primeira versão ainda não publicada                             |
|  2   | Os documentos da identum, um pacote por documento: `cnpj` (com o alfanumérico), `ie`, `cnh`, `renavam`, `license-plate`, `titulo-eleitor`, `pis`, `cns`, `certidao`, e mais o `rg`.        | Em andamento: todos com código pronto                                                        |
|  3   | Pagamentos e fiscal: `pix`, `pix-copia-e-cola`, `payment-card`, `boleto`, `bank-account`, `banks`, `chave-nfe`, `ncm`, `cfop`.                                                             | Em andamento: todos com código pronto                                                        |
|  4   | Endereço, contato, datas e utilidades: `cep`, `phone`, `ddd`, `ibge`, `holidays`, `business-days`, `number-to-words` e o `fake-data`, com pessoas, empresas, veículos e cartões coerentes. | Em andamento: todos com código pronto                                                        |
|  5   | Novas linguagens e ferramentas: Python e Java, com os mesmos nomes e os mesmos casos do spec, a linha de comando `capibr` e o plugin do Faker.                                             | Em andamento: os 29 pacotes com código pronto em Python e em Java, e a CLI e o Faker prontos |

O que já existe e o que vem por aí, biblioteca por biblioteca, está no
[catálogo](/bibliotecas/).

### E a identum?

A [`@safeaccess/identum`](https://capibr.github.io/safeaccess-identum/) é a biblioteca que deu
origem ao Capibr: valida 13 documentos em TypeScript e PHP e continua publicada e mantida. Na
fase 2 ela é dividida nos pacotes do Capibr, um por documento, levando todos os casos de teste: os
13 documentos dela já têm pacote com código pronto.
Quem usa a identum hoje pode continuar usando; quando os pacotes novos saírem, haverá um guia de
migração.

## Contribuir

Toda ajuda é bem-vinda, e a mais valiosa costuma ser a menor: **um caso de teste** em que uma
biblioteca erra.

- **Achou um erro?** Abra uma issue no repositório da biblioteca com a entrada, o resultado que
  veio e o que você esperava.
- **Um documento novo ou uma regra que mudou?** Comece pelo [spec](/spec), com o link da norma
  oficial.
- **Código?** Leia o `AGENTS.md` e o `CONTRIBUTING.md` do repositório. Os títulos de pull
  request seguem [Conventional Commits](https://www.conventionalcommits.org/pt-br/), e o merge é
  sempre squash.

Os repositórios:

| Repositório                                                               | O que tem                                                                                                                         |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [capibr/br](https://github.com/capibr/br)                                 | Os 29 pacotes (o `core`, os documentos, as tabelas e as utilidades) em TypeScript, PHP, Python e Java, a CLI e o plugin do Faker. |
| [capibr/spec](https://github.com/capibr/spec)                             | Os casos de teste compartilhados.                                                                                                 |
| [capibr/safeaccess-identum](https://github.com/capibr/safeaccess-identum) | A identum, com 13 documentos.                                                                                                     |
| [capibr/capibr.github.io](https://github.com/capibr/capibr.github.io)     | Este site.                                                                                                                        |

## Segurança

Achou uma vulnerabilidade? **Não abra uma issue pública.** Use o reporte privado do GitHub no
repositório afetado e siga a [política de
segurança](https://github.com/capibr/br/blob/main/SECURITY.md). Respondemos em até 48 horas.

## Licença

Todo o código do Capibr, este site incluído, é publicado sob a
[licença MIT](https://github.com/capibr/capibr.github.io/blob/main/LICENSE): use, copie, altere e
distribua, inclusive em projetos comerciais, mantendo o aviso de copyright.

<style>
.capi-portrait {
    float: right;
    margin: 0 0 16px 24px;
}
@media (max-width: 640px) {
    .capi-portrait {
        float: none;
        margin: 0 auto 16px;
    }
}
</style>
