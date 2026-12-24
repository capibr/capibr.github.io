---
description: '@capibr/cfop, capibr/cfop, capibr-cfop e io.github.capibr:capibr-cfop: a Tabela de CFOP do Informe Técnico 2023.002 do Portal da NF-e, versão 2.10, com título, nota explicativa, vigência e indicadores de cada código, validação numa data e busca sem acento, em TypeScript, PHP, Python e Java.'
---

# cfop <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cfop" />

A Tabela de CFOP (Código Fiscal de Operações e Prestações) pelo Informe Técnico 2023.002 do Portal
da NF-e: os 619 códigos da versão 2.10, com título, descrição, vigência e os indicadores da
tabela, consulta pelo código, validação numa data, formatação e busca sem acentos. Funciona
offline, com a tabela embutida no pacote. O CFOP vai em cada item da
[NF-e](/bibliotecas/chave-nfe), ao lado do [NCM](/bibliotecas/ncm).

| Linguagem               | Pacote                                                                                               | Requisito   | Código-fonte                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cfop`](https://www.npmjs.com/package/@capibr/cfop)                                         | Node.js 22  | [packages/js/cfop](https://github.com/capibr/br/tree/main/packages/js/cfop)         |
| PHP                     | [`capibr/cfop`](https://packagist.org/packages/capibr/cfop)                                          | PHP 8.3     | [packages/php/cfop](https://github.com/capibr/br/tree/main/packages/php/cfop)       |
| Python                  | [`capibr-cfop`](https://pypi.org/project/capibr-cfop/)                                               | Python 3.10 | [packages/python/cfop](https://github.com/capibr/br/tree/main/packages/python/cfop) |
| Java                    | [`io.github.capibr:capibr-cfop`](https://central.sonatype.com/artifact/io.github.capibr/capibr-cfop) | Java 17     | [packages/java/cfop](https://github.com/capibr/br/tree/main/packages/java/cfop)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [consulta online](/ferramentas/#cfop), que roda
este mesmo código. O pacote não tem dependências, nem mesmo o `core`.

::: info Uma tabela, não um validador de documento
O `cfop` não segue o desenho dos documentos (`validate()`, `format()`, `generate()`): ele responde
o que a tabela oficial diz de um código e se ele está em vigor numa data. Qual CFOP usar numa
operação continua sendo uma decisão fiscal; o pacote não escolhe o código por você.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cfop
```

```sh [composer]
composer require capibr/cfop
```

```sh [pip]
pip install capibr-cfop
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cfop</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cfop:0.1.0")
```

:::

## API em um relance

| O que              | TypeScript             | PHP                           | Python                      | Java                                             | Devolve                                                                     |
| ------------------ | ---------------------- | ----------------------------- | --------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| Consultar          | `find(code)`           | `Cfop::find($code)`           | `cfop.find(code)`           | `Cfop.find(code)`                                | a entrada do código, em vigor ou não, ou nulo quando ele não está na tabela |
| Em vigor numa data | `isValid(code, date?)` | `Cfop::isValid($code, $date)` | `cfop.is_valid(code, date)` | `Cfop.isValid(code)`, `Cfop.isValid(code, date)` | `true` quando o código está na tabela e em vigor na data (hoje, se faltar)  |
| Formatar           | `format(code)`         | `Cfop::format($code)`         | `cfop.format(code)`         | `Cfop.format(code)`                              | o código com o ponto (`'5.102'`), ou nulo quando não tem a forma de CFOP    |
| Buscar pelo texto  | `search(text)`         | `Cfop::search($text)`         | `cfop.search(text)`         | `Cfop.search(text)`                              | as entradas cujo título ou descrição contém todos os termos                 |
| Todos              | `all()`                | `Cfop::all()`                 | `cfop.all()`                | `Cfop.all()`                                     | as 619 entradas, em vigor ou não, em ordem crescente de código              |

Nulo é `null` em TypeScript e PHP, `None` em Python e `Optional.empty()` em Java (`find` devolve
`Optional<CfopInfo>` e `format`, `Optional<String>`).

`code` pode ser número (`5102`) ou texto: o primeiro dígito (1, 2, 3, 5, 6 ou 7), um ponto
opcional e mais três dígitos, com espaços em branco ASCII em volta (`' 5.102 '`). `format` vai só
pela forma: `format('5100')` dá `'5.100'`, mesmo sem o código na tabela. A data é um texto
`yyyy-mm-dd` ou a data da linguagem (`Date` em TypeScript, `DateTimeInterface` em PHP,
`datetime.date` em Python e `LocalDate` em Java), lida com o próprio ano, mês e dia; sem ela, vale
hoje. Uma data inválida é um erro (`RangeError` em TypeScript, `InvalidArgumentException` em PHP,
`ValueError` em Python e `IllegalArgumentException` em Java).

## Consultar, validar e buscar

::: code-group

```ts [TypeScript]
import { all, find, format, isValid, search } from '@capibr/cfop';

isValid('5101'); // true, em vigor hoje
isValid('5.101', '2026-12-24'); // true
isValid(5452, '2019-11-30'); // false, o 5.452 vale a partir de 01/12/2019
isValid('5100'); // false, não está na tabela

find('5101');
// {
//     code: '5101',
//     formatted: '5.101',
//     title: 'Venda de produção do estabelecimento.',
//     description: 'Classificam-se neste código as vendas de produtos industrializados...',
//     startDate: '2006-01-01',
//     endDate: null,
//     direction: 'exit',
//     scope: 'state',
//     allowedInNfe: true,
//     ...
// }

format('5101'); // '5.101'
search('COMBUSTIVEIS armazenagem').map((cfop) => cfop.code); // ['1663', '1664', ..., '6666']
all().length; // 619
```

```php [PHP]
use Capibr\Cfop\Cfop;

Cfop::isValid('5101');               // true, em vigor hoje
Cfop::isValid('5.101', '2026-12-24'); // true
Cfop::isValid(5452, '2019-11-30');   // false, o 5.452 vale a partir de 01/12/2019
Cfop::isValid('5100');               // false, não está na tabela

$cfop = Cfop::find('5101');
$cfop->title;     // 'Venda de produção do estabelecimento.'
$cfop->startDate; // '2006-01-01'
$cfop->direction; // CfopDirection::Exit
$cfop->scope;     // CfopScope::State
$cfop->toArray(); // ['code' => '5101', 'formatted' => '5.101', ...], o formato do TypeScript

Cfop::format('5101'); // '5.101'
count(Cfop::search('COMBUSTIVEIS armazenagem')); // 12
count(Cfop::all()); // 619
```

```python [Python]
import datetime

from capibr import cfop

cfop.is_valid("5101")  # True, em vigor hoje
cfop.is_valid("5.101", "2026-12-24")  # True
cfop.is_valid(5452, datetime.date(2019, 11, 30))  # False, o 5.452 vale a partir de 01/12/2019
cfop.is_valid("5100")  # False, não está na tabela

info = cfop.find("5101")
info.title  # 'Venda de produção do estabelecimento.'
info.start_date  # datetime.date(2006, 1, 1)
info.direction, info.scope  # ('exit', 'state')
info.to_dict()  # {'code': '5101', 'formatted': '5.101', ...}, o formato do TypeScript

cfop.format("5101")  # '5.101'
len(cfop.search("COMBUSTIVEIS armazenagem"))  # 12
len(cfop.all())  # 619
```

```java [Java]
import io.github.capibr.cfop.Cfop;
import io.github.capibr.cfop.CfopInfo;
import java.time.LocalDate;

Cfop.isValid("5101");                           // true, em vigor hoje
Cfop.isValid("5.101", "2026-12-24");            // true
Cfop.isValid(5452, LocalDate.of(2019, 11, 30)); // false, o 5.452 vale a partir de 01/12/2019
Cfop.isValid("5100");                           // false, não está na tabela

CfopInfo info = Cfop.find("5101").orElseThrow();
info.title();     // "Venda de produção do estabelecimento."
info.startDate(); // 2006-01-01
info.direction(); // CfopDirection.EXIT
info.scope();     // CfopScope.STATE
info.toMap();     // {code=5101, formatted=5.101, ...}, o formato do TypeScript

Cfop.format("5101");                           // Optional[5.101]
Cfop.search("COMBUSTIVEIS armazenagem").size(); // 12
Cfop.all().size();                             // 619
```

:::

Em PHP, `CfopInfo` é uma classe `readonly`, com `direction` e `scope` nos enums `CfopDirection`
(`Entry`, `Exit`) e `CfopScope` (`State`, `Interstate`, `Foreign`) e as datas como texto `Y-m-d`.
Em Python, é uma dataclass imutável com os campos em snake_case e as datas como `datetime.date`. Em
Java, é um record com os enums `CfopDirection` e `CfopScope` (cujo `code()` dá a string das outras
linguagens) e as datas como `LocalDate`. `toArray()`, `to_dict()` e `toMap()` dão as chaves e os
valores do TypeScript.

## Os indicadores

Cada entrada traz as colunas da planilha oficial, com nomes em inglês:

| Coluna da planilha             | TypeScript, PHP e Java  | Python                   | O que diz                                                                                                         |
| ------------------------------ | ----------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `CFOP`                         | `code`, `formatted`     | `code`, `formatted`      | O código (`'5102'`) e o código com ponto (`'5.102'`)                                                              |
| `Título do CFOP`               | `title`                 | `title`                  | O título, como a tabela o escreve                                                                                 |
| `Descrição (nota explicativa)` | `description`           | `description`            | A nota explicativa, como a tabela a escreve                                                                       |
| `Início de vigência`           | `startDate`             | `start_date`             | O primeiro dia de vigência                                                                                        |
| `Fim de vigência`              | `endDate`               | `end_date`               | O último dia de vigência, ou nulo quando o código não tem fim                                                     |
| `indNFe`                       | `allowedInNfe`          | `allowed_in_nfe`         | O CFOP é aceito na NF-e (os CFOP só de serviço de comunicação ou de transporte não são)                           |
| `indComunica`                  | `communication`         | `communication`          | CFOP de prestação de serviço de comunicação                                                                       |
| `indTransp`                    | `transport`             | `transport`              | CFOP de prestação de serviço de transporte ou ligado a ela                                                        |
| `indDevol`                     | `goodsReturn`           | `goods_return`           | CFOP de devolução                                                                                                 |
| `indRetor`                     | `shipmentReturn`        | `shipment_return`        | CFOP de retorno (a volta do que saiu em remessa)                                                                  |
| `indAnula`                     | `annulment`             | `annulment`              | CFOP de anulação de valor                                                                                         |
| `indRemes`                     | `shipment`              | `shipment`               | CFOP de remessa                                                                                                   |
| `indComb`                      | `fuel`, `fuelIndicator` | `fuel`, `fuel_indicator` | `fuel` é `indComb` diferente de 0 (combustível ou lubrificante); `fuelIndicator` é o valor da planilha, 0, 1 ou 2 |
| `indExcIBSCBS`                 | `ibsCbsOnlyTaxpayer`    | `ibs_cbs_only_taxpayer`  | O indicador da tabela para o contribuinte exclusivo do IBS e da CBS (o que não é contribuinte do ICMS)            |

Além das colunas, `direction` e `scope` vêm do primeiro dígito do código:

| Primeiro dígito | `direction`       | `scope`                         |
| --------------- | ----------------- | ------------------------------- |
| 1               | `entry` (entrada) | `state` (dentro do estado)      |
| 2               | `entry` (entrada) | `interstate` (com outro estado) |
| 3               | `entry` (entrada) | `foreign` (com o exterior)      |
| 5               | `exit` (saída)    | `state` (dentro do estado)      |
| 6               | `exit` (saída)    | `interstate` (com outro estado) |
| 7               | `exit` (saída)    | `foreign` (com o exterior)      |

Os indicadores são copiados da planilha como ela os traz; o significado de cada um é o que o
Informe Técnico 2023.002 define. O pacote não interpreta os valores 1 e 2 de `indComb`: os dois
contam como combustível em `fuel`, e o valor fica em `fuelIndicator`.

## Vigência

Cada código tem um início de vigência e, quando deixa de valer, um fim (os dois dias contam). A
consulta (`find`) devolve o código esteja ele em vigor ou não; a validação (`isValid`) também
confere a vigência na data de referência, que é hoje (no fuso horário local) quando falta. Na
versão 2.10 da tabela nenhum código tem fim de vigência, e 59 começam depois de 01/01/2006: o
5.452, por exemplo, vale a partir de 01/12/2019. Uma data fora do formato `yyyy-mm-dd` ou que não
existe no calendário (como `2026-02-30`) é um erro, mesmo quando o código não está na tabela.

## Busca

A busca procura no título e na descrição de cada código e devolve os que contêm todos os termos,
em ordem crescente de código. Os termos são separados por espaços em branco ASCII. A comparação
ignora a caixa das letras ASCII e os acentos das letras do português (á, à, â, ã, ä, é, è, ê, ë, í,
ì, î, ï, ó, ò, ô, õ, ö, ú, ù, û, ü, ç e ñ, maiúsculas ou minúsculas, inteiras ou decompostas com
marcas combinantes); qualquer outro caractere é comparado como está. Cada termo pode estar no meio
de uma palavra (`'comercializ'` acha `'comercialização'`). Uma busca sem termos devolve uma lista
vazia.

## Fonte e data de referência

Portal da NF-e, **Informe Técnico 2023.002, versão 2.10**, Tabela de CFOP (arquivo
`IT_2023_002_v2_10_Tabela_CFOP.xlsx`, obtido em **24/12/2026**), publicada na
[lista de informes técnicos do Portal da NF-e](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=hXzemuyNHW4=).
A tabela embutida tem os 619 códigos da planilha.

Quando sair uma versão nova do Informe Técnico, a tabela do pacote é gerada de novo, nas quatro
linguagens de uma vez, e sai numa versão nova. Os casos de
[`cfop.json`](https://github.com/capibr/br/blob/main/spec/cfop.json) (a lista dos 619 códigos, 52
consultas, 34 validações numa data, 19 formatações e 22 buscas) são os que as quatro linguagens
precisam responder igual.
