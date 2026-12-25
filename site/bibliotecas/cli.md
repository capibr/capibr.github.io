---
description: '@capibr/cli: a linha de comando capibr valida, formata e gera documentos brasileiros, lê boletos, Pix copia e cola e chaves de NF-e, lista feriados e mais, offline.'
---

# cli <Badge type="warning" text="Pré-lançamento" />

Os pacotes Capibr na linha de comando: o `capibr` valida, formata, limpa e gera documentos
brasileiros, lê boletos, Pix copia e cola e chaves de NF-e, lista feriados, soma e conta dias
úteis, escreve números por extenso e diz a UF de um DDD ou o tipo de um telefone. Funciona offline
e não depende de nada além dos próprios pacotes Capibr.

| Pacote                                                     | Requisito  | Código-fonte                                                              |
| ---------------------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| [`@capibr/cli`](https://www.npmjs.com/package/@capibr/cli) | Node.js 22 | [packages/js/cli](https://github.com/capibr/br/tree/main/packages/js/cli) |

O link do npm passa a funcionar quando a primeira versão for publicada. A CLI existe só em
JavaScript, e roda igual em qualquer sistema com Node.js.

## Instalação

::: code-group

```sh [npm]
npm install --global @capibr/cli
capibr --help
```

```sh [npx]
npx @capibr/cli validar cpf 529.982.247-25
```

:::

## Comandos

| Comando                               | Atalho | O que faz                                                        |
| ------------------------------------- | ------ | ---------------------------------------------------------------- |
| `capibr validar <tipo> <valor>`       | `v`    | Valida e diz o motivo quando o valor é inválido                  |
| `capibr formatar <tipo> <valor>`      | `f`    | Aplica a máscara oficial                                         |
| `capibr limpar <tipo> <valor>`        | `l`    | Tira a máscara e os separadores                                  |
| `capibr gerar <tipo>`                 | `g`    | Gera documentos válidos e dados de teste                         |
| `capibr boleto <linha>`               |        | Lê a linha digitável ou o código de barras                       |
| `capibr pix <copia-e-cola>`           |        | Lê um Pix copia e cola (BR Code)                                 |
| `capibr nfe <chave>`                  |        | Lê a chave de acesso de NF-e, NFC-e, CT-e e afins                |
| `capibr feriados <ano>`               |        | Lista os feriados e os pontos facultativos do ano                |
| `capibr dias-uteis somar <data> <n>`  | `du`   | A data `n` dias úteis depois (antes, com `n` negativo)           |
| `capibr dias-uteis contar <de> <ate>` | `du`   | Quantos dias úteis há entre duas datas                           |
| `capibr extenso <numero>`             |        | Números, valores em reais (`--reais`) e ordinais (`--ordinal`)   |
| `capibr ddd <codigo>`                 |        | A UF e as principais cidades de um DDD (`--uf XX` lista os DDDs) |
| `capibr telefone <numero>`            | `tel`  | O tipo, o DDD e as formas nacional e E.164 de um telefone        |

`capibr <comando> --help` mostra as opções de cada comando, e `capibr --version` a versão.

Os tipos de `validar`, `formatar` e `limpar` são `cpf`, `cnpj`, `pix`, `ie` (com `--uf`), `cnh`,
`renavam`, `placa`, `pis`, `cns`, `titulo-eleitor`, `certidao`, `cartao`, `cep`, `boleto`,
`pix-copia-e-cola`, `chave-nfe`, `telefone`, `rg` (com `--uf` ou `--cin`) e `conta-bancaria`
(agência e conta, com `--banco`). `gerar` faz os mesmos documentos e também `pessoa`, `empresa`,
`veiculo` e `cartao`, do [`fake-data`](/bibliotecas/fake-data). Os comandos e as opções ficam em
português, e o nome do pacote em inglês também vale como tipo: `phone`, `license-plate`,
`payment-card` e `bank-account`, e em `gerar` também `person`, `company` e `vehicle`.

## Exemplos

```sh
$ capibr validar cpf 529.982.247-25
529.982.247-25: válido (UF ES-RJ)

$ capibr v cnpj 11.222.333/0001-80
11.222.333/0001-80: inválido (dígito verificador não confere)

$ capibr validar ie 0013000001-9 --uf MT
0013000001-9: válido (UF MT)

$ capibr formatar cep 78005000
78005-000

$ capibr validar conta-bancaria 1234-3 12345678-9 --banco 001
1234-3 12345678-9: válido

$ capibr boleto "03399.02827 03356.661243 57800.201014 8 20460000027371"
tipo:             bancário
linha digitável:  03399.02827 03356.661243 57800.201014 8 20460000027371
código de barras: 03398204600000273719028203356661245780020101
banco:            033
vencimento:       2028-01-04
valor:            R$ 273,71

$ capibr dias-uteis somar 2026-12-23 5 --uf MT
2026-12-31

$ capibr extenso 1234,56 --reais
mil duzentos e trinta e quatro reais e cinquenta e seis centavos

$ capibr ddd 65
DDD:     65
UF:      MT
cidades: Cuiabá, Várzea Grande
```

Para gerar dados de teste:

```sh
capibr gerar cpf --qtd 3 --formatado
capibr gerar pessoa --uf MT --pix email --semente 42 --referencia 2026-12-23
capibr gerar empresa --uf SP --alfanumerico --json
capibr feriados 2026 --uf MT
capibr dias-uteis contar 01/12/2026 31/12/2026
```

## Em lote

Sem valor, ou com `-` no lugar dele, o comando lê um valor por linha da entrada padrão (linhas em
branco são ignoradas). Na conta bancária, cada linha traz a agência e a conta separadas por
espaço.

```sh
cat cnpjs.txt | capibr validar cnpj
capibr validar cpf - < cpfs.txt
capibr validar cnpj --json < cnpjs.txt > resultado.json
```

## Saída

- Texto para gente por padrão; `--json` (ou `-j`) dá JSON. Com um valor só, sai um objeto; com
  vários (da entrada padrão ou mais de um argumento), uma lista. `gerar --json` dá sempre uma
  lista. Em `validar`, o objeto é o resultado do pacote (`valid`, `reason`, `normalized`, `meta`)
  com a entrada em `input`.
- Código de saída: `0` quando tudo é válido, `1` quando algum valor é inválido (em `validar`,
  `boleto`, `pix`, `nfe`, `telefone` e `ddd`) e `2` em erro de uso (opção desconhecida, valor que
  falta, UF que não existe). As mensagens de erro vão para a saída de erro.
- `--uf` segue a [regra de UF](/bibliotecas/core#a-regra-de-uf) de todas as bibliotecas: `' mt '`
  vale `MT`, mas `'m t'` não, e dá erro de uso.

```sh
$ capibr validar cpf 529.982.247-25 --json
{
  "input": "529.982.247-25",
  "valid": true,
  "reason": null,
  "normalized": "52998224725",
  "meta": {
    "uf": "ES-RJ",
    "type": null,
    "brand": null,
    "keyType": null,
    "isHeadOffice": null,
    "isAlphanumeric": null,
    "pattern": null
  }
}
```

## Mesma semente, mesmos dados

`gerar --semente N` dá sempre os mesmos dados, e a primeira pessoa, empresa, veículo ou cartão de
uma semente é o mesmo que o [`fake-data`](/bibliotecas/fake-data) devolve com a mesma semente, em
qualquer linguagem. Para que não mude com o passar dos dias, passe também
`--referencia AAAA-MM-DD`. Com `--qtd`, os itens seguem a mesma sequência da semente. Os dados
gerados são fictícios e servem só para testes.

## Em código

O pacote também exporta a função que o binário usa, para rodar a CLI dentro de outro programa:

```ts
import { nodeIo, run } from '@capibr/cli';

const code = await run(['validar', 'cpf', '529.982.247-25'], nodeIo());
```
