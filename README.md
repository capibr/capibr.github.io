<div align="center">

<img src="site/public/logo.svg" alt="Capi, a capivara do Capibr" width="120" height="120">

<h1>capibr.github.io</h1>

<p><strong>Ferramentas abertas para o que só existe no Brasil.</strong></p>

<p>
O site da organização <a href="https://github.com/capibr">Capibr</a>: o catálogo das
bibliotecas, a documentação de cada uma e as ferramentas online, publicado em
<a href="https://capibr.github.io/">capibr.github.io</a>.
</p>

<p>
<a href="https://github.com/capibr/capibr.github.io/actions/workflows/deploy.yml"><img alt="Site" src="https://img.shields.io/github/actions/workflow/status/capibr/capibr.github.io/deploy.yml?branch=main&amp;style=flat-square&amp;label=site&amp;color=1f9d55"></a>
<a href="LICENSE"><img alt="Licença: MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-1f9d55?style=flat-square"></a>
<img alt="Node.js 22 ou mais recente" src="https://img.shields.io/badge/node-%E2%89%A522-1f9d55?style=flat-square">
<img alt="VitePress 1.6.4" src="https://img.shields.io/badge/VitePress-1.6.4-1f9d55?style=flat-square">
</p>

</div>

## O que tem no site

Cada página de biblioteca mostra a instalação e os exemplos em TypeScript, PHP, Python e Java.
Tudo está em pré-lançamento: o código está pronto no [capibr/br](https://github.com/capibr/br), mas a
primeira versão ainda não foi publicada nos registros.

| Página                                                                    | O que mostra                                                                                                                                                          |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Início](https://capibr.github.io/)                                       | O que é o Capibr, o que as bibliotecas têm em comum, a mesma API nas quatro linguagens.                                                                               |
| [Começar](https://capibr.github.io/guia/comecar)                          | Instalação com npm, composer, pip, Maven e Gradle e o primeiro exemplo.                                                                                               |
| [Bibliotecas](https://capibr.github.io/bibliotecas/)                      | O catálogo, com o que está pronto e o que vem por aí.                                                                                                                 |
| [core](https://capibr.github.io/bibliotecas/core)                         | A base comum: códigos de motivo, resultado, classe base e aleatórios.                                                                                                 |
| [cpf](https://capibr.github.io/bibliotecas/cpf)                           | A API completa do pacote de CPF, com a região fiscal.                                                                                                                 |
| [cnpj](https://capibr.github.io/bibliotecas/cnpj)                         | CNPJ numérico e alfanumérico, com matriz ou filial.                                                                                                                   |
| [ie](https://capibr.github.io/bibliotecas/ie)                             | Inscrição Estadual dos 27 estados, com a regra de cada UF.                                                                                                            |
| [pix](https://capibr.github.io/bibliotecas/pix)                           | Chaves Pix dos cinco tipos, com o tipo detectado.                                                                                                                     |
| [cnh](https://capibr.github.io/bibliotecas/cnh)                           | Número de registro da CNH.                                                                                                                                            |
| [renavam](https://capibr.github.io/bibliotecas/renavam)                   | RENAVAM de 11 dígitos.                                                                                                                                                |
| [license-plate](https://capibr.github.io/bibliotecas/license-plate)       | Placa Mercosul e antiga, com o padrão detectado.                                                                                                                      |
| [titulo-eleitor](https://capibr.github.io/bibliotecas/titulo-eleitor)     | Título de eleitor, com o código do estado de 01 a 28.                                                                                                                 |
| [certidao](https://capibr.github.io/bibliotecas/certidao)                 | Matrícula das certidões de nascimento, casamento e óbito.                                                                                                             |
| [pis](https://capibr.github.io/bibliotecas/pis)                           | PIS, PASEP, NIS e NIT.                                                                                                                                                |
| [cns](https://capibr.github.io/bibliotecas/cns)                           | Cartão Nacional de Saúde, definitivo ou provisório.                                                                                                                   |
| [payment-card](https://capibr.github.io/bibliotecas/payment-card)         | Número de cartão pelo Luhn, com a bandeira.                                                                                                                           |
| [cep](https://capibr.github.io/bibliotecas/cep)                           | CEP: formato, máscara e geração.                                                                                                                                      |
| [rg](https://capibr.github.io/bibliotecas/rg)                             | RG pelo formato e a CIN pelo CPF.                                                                                                                                     |
| [boleto](https://capibr.github.io/bibliotecas/boleto)                     | Boleto bancário e de arrecadação, com banco, vencimento e valor.                                                                                                      |
| [bank-account](https://capibr.github.io/bibliotecas/bank-account)         | Agência e conta do Banco do Brasil, Santander, Bradesco e Itaú.                                                                                                       |
| [banks](https://capibr.github.io/bibliotecas/banks)                       | Os participantes do STR, pelo código COMPE ou pelo ISPB.                                                                                                              |
| [pix-copia-e-cola](https://capibr.github.io/bibliotecas/pix-copia-e-cola) | Pix copia e cola (BR Code): leitura, validação e montagem.                                                                                                            |
| [chave-nfe](https://capibr.github.io/bibliotecas/chave-nfe)               | Chave de acesso de 44 posições de NF-e, NFC-e, CT-e e outros.                                                                                                         |
| [ncm](https://capibr.github.io/bibliotecas/ncm)                           | A tabela NCM vigente, com hierarquia, busca e vigências.                                                                                                              |
| [cfop](https://capibr.github.io/bibliotecas/cfop)                         | Os 619 CFOP da tabela oficial, com vigência e indicadores.                                                                                                            |
| [phone](https://capibr.github.io/bibliotecas/phone)                       | Telefones pelas regras de numeração da Anatel.                                                                                                                        |
| [ddd](https://capibr.github.io/bibliotecas/ddd)                           | Os 67 DDDs em vigor, com estado e municípios.                                                                                                                         |
| [ibge](https://capibr.github.io/bibliotecas/ibge)                         | As 27 UFs e os 5.571 municípios do IBGE, com o dígito do código.                                                                                                      |
| [holidays](https://capibr.github.io/bibliotecas/holidays)                 | Feriados nacionais e estaduais e pontos facultativos.                                                                                                                 |
| [business-days](https://capibr.github.io/bibliotecas/business-days)       | Confere, soma e conta dias úteis.                                                                                                                                     |
| [number-to-words](https://capibr.github.io/bibliotecas/number-to-words)   | Números, valores em reais e ordinais por extenso.                                                                                                                     |
| [fake-data](https://capibr.github.io/bibliotecas/fake-data)               | Pessoa, empresa, veículo e cartão falsos e coerentes, para testes.                                                                                                    |
| [cli](https://capibr.github.io/bibliotecas/cli)                           | A linha de comando `capibr`.                                                                                                                                          |
| [faker](https://capibr.github.io/bibliotecas/faker)                       | O plugin do Faker, em TypeScript e PHP.                                                                                                                               |
| [Ferramentas](https://capibr.github.io/ferramentas/)                      | Validadores e geradores de 19 documentos, consultas de bancos, NCM, CFOP, municípios e DDD, feriados, dias úteis, extenso e o gerador de dados de teste no navegador. |
| [Spec](https://capibr.github.io/spec)                                     | Os casos de teste que toda linguagem precisa passar.                                                                                                                  |
| [Sobre](https://capibr.github.io/sobre)                                   | A mascote, o roteiro em fases, como contribuir, segurança.                                                                                                            |

Para modelos de linguagem, o build também publica
[`llms.txt`](https://capibr.github.io/llms.txt) e
[`llms-full.txt`](https://capibr.github.io/llms-full.txt), além de uma cópia em Markdown de cada
página.

## Rodar localmente

Node.js 22 ou mais recente (o CI usa a versão do `.nvmrc`).

```sh
npm ci
npm run dev       # servidor de desenvolvimento em http://localhost:5173
npm test          # teste rápido das ferramentas com o código das bibliotecas
npm run build     # build completo em site/.vitepress/dist, com llms.txt
npm run preview   # serve o build
```

O build falha se algum link interno estiver quebrado.

## Estrutura

| Caminho                      | O que é                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `site/`                      | As páginas em Markdown (VitePress).                                                                          |
| `site/.vitepress/config.mts` | Configuração: menu, barra lateral, busca, Open Graph, sitemap, aliases.                                      |
| `site/.vitepress/theme/`     | Tema: estilos (`styles/`), componentes da home, das ferramentas e lógica.                                    |
| `site/public/`               | Logo, favicons e a imagem de compartilhamento.                                                               |
| `vendor/capibr/`             | **Cópias sincronizadas** do código TypeScript das bibliotecas (veja abaixo).                                 |
| `scripts/sync-libs.mjs`      | Copia o código e os casos do spec de um clone de `capibr/br` para `vendor/`.                                 |
| `scripts/smoke.mjs`          | Roda a lógica das ferramentas no Node contra os casos do spec e confere as páginas do catálogo (`npm test`). |
| `scripts/llms.mjs`           | Gera `llms.txt`, `llms-full.txt` e as cópias em Markdown depois do build.                                    |

## Visual

- **Cores** em `site/.vitepress/theme/styles/tokens.css`, tiradas da Capi e da marca: barro
  `#B0733F`, folha `#1F9D55`, o verde mata quase preto `#0D1712` no fundo do tema escuro (da
  família do `#15402A` dos favicons e do avatar) e o ipê `#FFCD2E`, o sinal de certo da folha,
  só em destaques pequenos. Os tons foram conferidos para contraste AA no tema claro e no escuro.
- **Fontes** servidas pelo próprio site (pacotes `@fontsource-variable`, licença SIL OFL):
  Bricolage Grotesque nos títulos, Figtree no texto e JetBrains Mono no código.
- **Mascote**: toda imagem da Capi no site vem do `logo` do `config.mts`, que aponta para
  `site/public/logo.svg`. Para trocar a mascote, troque esse arquivo e os favicons.
- **Números da qualidade** da home ficam em `site/.vitepress/theme/data/quality.ts`, e o
  status e as linguagens dos pacotes em `data/catalog.ts`. Atualize os dois junto com o catálogo.

## As bibliotecas em `vendor/`

As ferramentas online rodam o próprio código-fonte dos pacotes, para mostrar exatamente o que
eles devolvem. Como o CI deste repositório não enxerga o
[capibr/br](https://github.com/capibr/br), o código usado fica copiado em `vendor/capibr/`
(os 29 pacotes, cada um com o seu `src`, e os casos do spec em `vendor/capibr/spec`) e o VitePress
aponta os `@capibr/<nome>` para essas cópias. O `npm test` roda as ferramentas contra esses casos.

**Não edite `vendor/` à mão.** Para atualizar depois de uma mudança no `br`:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
npm test
```

O script também atualiza `vendor/capibr/README.md` com o commit de origem. Um pacote que ainda está
num branch próprio vem de um segundo clone, listado depois do principal e separado por `:`
(`CAPIBR_BR_PATH=../br:../br-feature`); cada pacote sai do primeiro clone que o tem. Quando os
pacotes saírem no npm, a ideia é trocar as cópias por dependências normais.

**Depois do merge da integração no `main` do `br`** (previsto para 1º de janeiro de 2027), sincronize
de novo a partir de um clone do `br` no `main`, com um clone só, para que o `vendor/capibr/README.md`
aponte para o `main` em vez dos branches de hoje:

```sh
git -C ../br switch main
git -C ../br pull
CAPIBR_BR_PATH=../br npm run sync-libs
npm test
npm run build
```

Confira que todas as linhas do `vendor/capibr/README.md` dizem `main` e, se o spec ou os pacotes
mudaram, atualize os números de `site/.vitepress/theme/data/quality.ts` e o status em
`data/catalog.ts` (e no `bibliotecas/index.md`) quando as versões saírem nos registros.

## Publicação

O workflow [`deploy.yml`](.github/workflows/deploy.yml) roda o teste e o build em todo pull
request e, a cada push na `main`, publica o site no GitHub Pages
(`actions/upload-pages-artifact` e `actions/deploy-pages`). Em Settings, Pages, a origem precisa
estar como **GitHub Actions**.

## Contribuir

Correções de texto e páginas novas são bem-vindas. Os títulos de pull request seguem
[Conventional Commits](https://www.conventionalcommits.org/pt-br/) e o merge é squash. Formatação
com Prettier (4 espaços, aspas simples, 100 colunas), sem travessão longo no texto: use vírgula,
dois-pontos ou parênteses. Todo texto do site é em português; no código, os nomes (variáveis,
funções, tipos, arquivos) são em inglês e os comentários em português.

Vulnerabilidades: siga a [política de segurança](https://github.com/capibr/br/blob/main/SECURITY.md),
nunca uma issue pública.

## Licença

[MIT](LICENSE)
