---
description: '@capibr/ncm, capibr/ncm, capibr-ncm e io.github.capibr:capibr-ncm: a tabela vigente da Nomenclatura Comum do Mercosul (NCM) embutida no pacote, com descrição, hierarquia, formatação, busca por texto e as vigências desde 2022, em TypeScript, PHP, Python e Java.'
---

# ncm <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="ncm" />

A Nomenclatura Comum do Mercosul (NCM): a tabela vigente embutida no pacote, com a descrição, o
início da vigência e os itens acima de cada código, a formatação, a busca por texto e as vigências
desde 01/04/2022. Funciona offline. O código de oito dígitos é o que vai em cada item da
[NF-e](/bibliotecas/chave-nfe).

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/ncm`](https://www.npmjs.com/package/@capibr/ncm)                                         | Node.js 22  | [packages/js/ncm](https://github.com/capibr/br/tree/main/packages/js/ncm)         |
| PHP                     | [`capibr/ncm`](https://packagist.org/packages/capibr/ncm)                                          | PHP 8.3     | [packages/php/ncm](https://github.com/capibr/br/tree/main/packages/php/ncm)       |
| Python                  | [`capibr-ncm`](https://pypi.org/project/capibr-ncm/)                                               | Python 3.10 | [packages/python/ncm](https://github.com/capibr/br/tree/main/packages/python/ncm) |
| Java                    | [`io.github.capibr:capibr-ncm`](https://central.sonatype.com/artifact/io.github.capibr/capibr-ncm) | Java 17     | [packages/java/ncm](https://github.com/capibr/br/tree/main/packages/java/ncm)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [consulta online](/ferramentas/#ncm), que roda este
mesmo código. O pacote não tem dependências, nem mesmo o `core`.

::: info Uma tabela, não um validador de documento
O `ncm` não segue o desenho dos documentos (`validate()`, `format()`, `generate()`): ele responde
se um código está na tabela vigente e o que a tabela diz dele. A tabela pesa cerca de 800 kB no
pacote de cada linguagem.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/ncm
```

```sh [composer]
composer require capibr/ncm
```

```sh [pip]
pip install capibr-ncm
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-ncm</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-ncm:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript              | PHP                            | Python                        | Java                        | Devolve                                                                      |
| ---------------------- | ----------------------- | ------------------------------ | ----------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| O código vale na nota? | `isValid(code)`         | `Ncm::isValid($code)`          | `ncm.is_valid(code)`          | `Ncm.isValid(code)`         | `true` quando é um código de oito dígitos da tabela vigente                  |
| O item e a hierarquia  | `find(code)`            | `Ncm::find($code)`             | `ncm.find(code)`              | `Ncm.find(code)`            | o item de qualquer nível, com `startDate` e `hierarchy`, ou nulo             |
| Formatar               | `format(code)`          | `Ncm::format($code)`           | `ncm.format(code)`            | `Ncm.format(code)`          | o código com os pontos da tabela, ou nulo quando não tem forma de código     |
| O capítulo             | `chapter(code)`         | `Ncm::chapter($code)`          | `ncm.chapter(code)`           | `Ncm.chapter(code)`         | o capítulo (dois primeiros dígitos) de um código, ou nulo                    |
| Buscar pelo texto      | `search(text, limit?)`  | `Ncm::search($text, $limit)`   | `ncm.search(text, limit=20)`  | `Ncm.search(text[, limit])` | os códigos de oito dígitos com todas as palavras de `text`, até `limit` (20) |
| Em vigor numa data     | `isValidOn(code, date)` | `Ncm::isValidOn($code, $date)` | `ncm.is_valid_on(code, date)` | `Ncm.isValidOn(code, date)` | `true` quando o código de oito dígitos estava em vigor na data               |

Nulo é `null` em TypeScript e PHP, `None` em Python e `Optional.empty()` em Java. `NcmItem` tem
`code` (só dígitos), `formatted` e `description`; `NcmInfo` soma `startDate` (o início da vigência)
e `hierarchy` (os itens acima dele). Um limite menor que 1 na busca é um erro (`RangeError` em
TypeScript, `InvalidArgumentException` em PHP, `ValueError` em Python e
`IllegalArgumentException` em Java), e uma data que não é do calendário ou é anterior a 2022-04-01
também.

## Consultar, formatar e buscar

::: code-group

```ts [TypeScript]
import { chapter, find, format, isValid, isValidOn, search } from '@capibr/ncm';

isValid('0101.21.00'); // true
isValid('01012100'); // true
isValid('0101'); // false, só um código de oito dígitos vale
isValid('0101.21.01'); // false, não está na tabela

find('0101.21.00');
// {
//     code: '01012100',
//     formatted: '0101.21.00',
//     description: 'Reprodutores de raça pura',
//     startDate: '2022-04-01',
//     hierarchy: [
//         { code: '01', formatted: '01', description: 'Animais vivos.' },
//         { code: '0101', formatted: '0101', description: 'Cavalos, asininos e muares, vivos.' },
//         { code: '01012', formatted: '0101.2', description: 'Cavalos:' },
//     ],
// }

format('01012100'); // '0101.21.00'
format('010121'); // '0101.21'
chapter('2203.00.00')?.description; // 'Bebidas, líquidos alcoólicos e vinagres.'

search('cavalos').map((item) => item.code); // ['01012100', '01012900', '01013000', '01019000']
search('CAFÉ torrado', 3).map((item) => item.formatted);
// ['0901.11.10', '0901.11.90', '0901.12.00']

isValidOn('0207.12.00', '2023-03-31'); // true, saiu da tabela em 2023-04-01
isValidOn('0207.12.00', '2023-04-01'); // false
isValidOn('0207.12.10', new Date(2023, 3, 1)); // true
```

```php [PHP]
use Capibr\Ncm\Ncm;

Ncm::isValid('0101.21.00'); // true
Ncm::isValid('0101');       // false, só um código de oito dígitos vale

$info = Ncm::find('0101.21.00');
$info->description;            // 'Reprodutores de raça pura'
$info->startDate;              // '2022-04-01'
$info->hierarchy[1]->formatted; // '0101'
$info->toArray();              // as chaves do TypeScript, com a hierarquia em arrays

Ncm::format('01012100');         // '0101.21.00'
Ncm::chapter('2203.00.00')?->description; // 'Bebidas, líquidos alcoólicos e vinagres.'

array_map(fn ($item) => $item->code, Ncm::search('cavalos'));
// ['01012100', '01012900', '01013000', '01019000']

Ncm::isValidOn('0207.12.00', '2023-03-31'); // true, saiu da tabela em 2023-04-01
Ncm::isValidOn('0207.12.10', new DateTimeImmutable('2023-04-01')); // true
```

```python [Python]
import datetime

from capibr import ncm

ncm.is_valid("0101.21.00")  # True
ncm.is_valid("0101")  # False, só um código de oito dígitos vale

info = ncm.find("0101.21.00")
info.description  # 'Reprodutores de raça pura'
info.start_date  # datetime.date(2022, 4, 1)
[item.code for item in info.hierarchy]  # ['01', '0101', '01012']
info.to_dict()  # as chaves do TypeScript, com a data como 'yyyy-mm-dd'

ncm.format("01012100")  # '0101.21.00'
ncm.chapter("2203.00.00").description  # 'Bebidas, líquidos alcoólicos e vinagres.'

[item.code for item in ncm.search("cavalos")]  # ['01012100', '01012900', '01013000', '01019000']

ncm.is_valid_on("0207.12.00", "2023-03-31")  # True, saiu da tabela em 2023-04-01
ncm.is_valid_on("0207.12.10", datetime.date(2023, 4, 1))  # True
```

```java [Java]
import io.github.capibr.ncm.Ncm;
import io.github.capibr.ncm.NcmInfo;
import java.time.LocalDate;

Ncm.isValid("0101.21.00"); // true
Ncm.isValid("0101"); // false, só um código de oito dígitos vale

NcmInfo info = Ncm.find("0101.21.00").orElseThrow();
info.description(); // "Reprodutores de raça pura"
info.startDate(); // 2022-04-01
info.hierarchy().get(1).formatted(); // "0101"
info.toMap(); // as chaves do TypeScript, com a data como "yyyy-mm-dd"

Ncm.format("01012100"); // Optional[0101.21.00]
Ncm.chapter("2203.00.00").orElseThrow().description();
// "Bebidas, líquidos alcoólicos e vinagres."

Ncm.search("cavalos").stream().map(NcmInfo::code).toList();
// [01012100, 01012900, 01013000, 01019000]

Ncm.isValidOn("0207.12.00", "2023-03-31"); // true, saiu da tabela em 2023-04-01
Ncm.isValidOn("0207.12.10", LocalDate.of(2023, 4, 1)); // true
```

:::

Em PHP, `NcmItem` e `NcmInfo` são classes `readonly` com `toArray()`, e a data é uma string `Y-m-d`
ou um `DateTimeInterface`. Em Python, são dataclasses congeladas: `start_date` é um
`datetime.date`, `hierarchy` uma tupla, e `to_dict()` dá as chaves e a data das outras linguagens.
Em Java, são records com `toMap()`: `startDate()` é um `LocalDate`, `hierarchy()` uma lista
imutável, e um código `null` vale como um valor sem forma de código. Em TypeScript, a data é uma
string `yyyy-mm-dd` ou um `Date`, lido com o ano, o mês e o dia locais.

## Como um código é lido

Um código vai só em dígitos (`01012100`) ou com os pontos da tabela oficial (`0101.21.00`). Das
pontas saem só espaço, tabulação, quebra de linha, retorno de carro, NUL e tabulação vertical;
qualquer outro caractere, um ponto fora do lugar ou dígitos que não são ASCII deixam o valor sem
forma de código.

O exemplo abaixo desce do capítulo ao subitem `0102.29.11`:

| Nível      | Dígitos | Código       | Descrição                        |
| ---------- | ------- | ------------ | -------------------------------- |
| Capítulo   | 2       | `01`         | Animais vivos.                   |
| Posição    | 4       | `0102`       | Animais vivos da espécie bovina. |
| Subposição | 5       | `0102.2`     | Bovinos domésticos:              |
| Subposição | 6       | `0102.29`    | Outros                           |
| Item       | 7       | `0102.29.1`  | Para reprodução                  |
| Subitem    | 8       | `0102.29.11` | Prenhes ou com cria ao pé        |

- A **validação** aceita só um código de oito dígitos (o subitem, que vai na nota fiscal) que está
  na tabela vigente.
- A **consulta** devolve um item de qualquer nível que está na tabela, com a descrição, o início da
  vigência e a hierarquia: os itens acima dele, do capítulo ao item imediatamente acima, só os que
  existem na tabela. `0409.00.00`, Mel natural, fica direto sob o capítulo `04`, porque a posição
  `0409` não se divide.
- A **formatação** e o **capítulo** olham só a forma do código, não se ele existe na tabela.
- A **busca** devolve códigos de oito dígitos, em ordem de código, cuja descrição somada às dos
  itens acima dele (menos a do capítulo) contém todas as palavras do texto. Caixa e acentos não
  contam. O limite padrão é 20 códigos.
- A **vigência numa data** lê a tabela vigente, a partir do início da vigência de cada código, e
  os períodos encerrados desde 01/04/2022, a entrada em vigor da NCM 2022. Uma data anterior a
  essa é um erro, porque o histórico embutido não a cobre.

## Fonte e data de referência

A Tabela NCM do Portal Único Siscomex
([portalunico.siscomex.gov.br](https://portalunico.siscomex.gov.br/classif/#/nomenclatura/tabela)),
**"Vigente em 24/12/2026"**, com a **Resolução Gecex nº 948/2026** como último ato, exportada em
24/12/2026: 15.157 itens, dos quais 10.516 códigos de oito dígitos, em 96 capítulos, mais 72
períodos encerrados de códigos de oito dígitos do histórico desde 01/04/2022. A exportação de
tabelas futuras estava vazia nessa data.

As descrições vêm como a tabela as escreve, sem os travessões que marcam o recuo e sem as marcas de
itálico, subscrito e sobrescrito. Quando a Gecex publicar uma nova resolução, a tabela é exportada
de novo, gerada nas quatro linguagens de uma vez e sai numa versão nova. Os casos de
[`ncm.json`](https://github.com/capibr/br/blob/main/spec/ncm.json) (41 de validação e consulta, 20
de formatação, 13 de capítulo, 18 buscas, 20 de vigência numa data e os erros de limite e de data)
são os que as quatro linguagens precisam responder igual.
