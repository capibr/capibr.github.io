---
description: '@capibr/banks, capibr/banks, capibr-banks e io.github.capibr:capibr-banks: os bancos e demais participantes do STR pela lista do Banco Central, com busca pelo código de três dígitos (COMPE) e pelo ISPB, em TypeScript, PHP, Python e Java.'
---

# banks <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="banks" />

Os bancos e demais instituições participantes do STR (Sistema de Transferência de Reservas), pela
lista do Banco Central: busca pelo código de três dígitos (o código COMPE dos boletos e das
transferências) e pelo ISPB. Funciona offline, com a lista embutida no pacote. É o nome por trás
do código de banco que o [`boleto`](/bibliotecas/boleto) e o
[`bank-account`](/bibliotecas/bank-account) devolvem.

| Linguagem               | Pacote                                                                                                 | Requisito   | Código-fonte                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/banks`](https://www.npmjs.com/package/@capibr/banks)                                         | Node.js 22  | [packages/js/banks](https://github.com/capibr/br/tree/main/packages/js/banks)         |
| PHP                     | [`capibr/banks`](https://packagist.org/packages/capibr/banks)                                          | PHP 8.3     | [packages/php/banks](https://github.com/capibr/br/tree/main/packages/php/banks)       |
| Python                  | [`capibr-banks`](https://pypi.org/project/capibr-banks/)                                               | Python 3.10 | [packages/python/banks](https://github.com/capibr/br/tree/main/packages/python/banks) |
| Java                    | [`io.github.capibr:capibr-banks`](https://central.sonatype.com/artifact/io.github.capibr/capibr-banks) | Java 17     | [packages/java/banks](https://github.com/capibr/br/tree/main/packages/java/banks)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [consulta online](/ferramentas/#banks), que roda
este mesmo código. O pacote não tem dependências, nem mesmo o `core`.

::: info Uma lista, não um validador de documento
O `banks` não segue o desenho dos documentos (`validate()`, `format()`, `generate()`): ele responde
quem é o participante de um código ou de um ISPB. Para conferir os dígitos de uma agência e de uma
conta, use o [`bank-account`](/bibliotecas/bank-account).
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/banks
```

```sh [composer]
composer require capibr/banks
```

```sh [pip]
pip install capibr-banks
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-banks</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-banks:0.1.0")
```

:::

## API em um relance

| O que                       | TypeScript         | PHP                        | Python                     | Java                     | Devolve                                                                                              |
| --------------------------- | ------------------ | -------------------------- | -------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------- |
| Pelo código de três dígitos | `findByCode(code)` | `Banks::findByCode($code)` | `banks.find_by_code(code)` | `Banks.findByCode(code)` | o participante, ou `null` (`None` em Python, `Optional.empty()` em Java) quando ninguém tem o código |
| Pelo ISPB                   | `findByIspb(ispb)` | `Banks::findByIspb($ispb)` | `banks.find_by_ispb(ispb)` | `Banks.findByIspb(ispb)` | o participante, ou `null` (`None`, `Optional.empty()`) quando ninguém tem o ISPB                     |
| Todos                       | `all()`            | `Banks::all()`             | `banks.all()`              | `Banks.all()`            | os 473 participantes da lista, em ordem crescente de ISPB                                            |

`code` pode ser número (`1`) ou texto de 1 a 3 dígitos ASCII; `ispb`, número ou texto de 1 a 8
dígitos ASCII. Nos dois, os espaços em branco ASCII (espaço, tabulação, quebra de linha, retorno de
carro, avanço de página e tabulação vertical) saem de qualquer posição e o valor é completado com
zeros à esquerda (`1` é `'001'`, `208` é `'00000208'`). Qualquer outro caractere (ponto, hífen,
sinal, espaço sem quebra, dígitos de largura total) faz a busca não achar nada. Em Python, um
`bool` ou um `float` também não acha nada, e em Java, `null`. Cada chamada devolve cópias: mudar o
resultado não muda a lista embutida.

## Buscar pelo código e pelo ISPB

::: code-group

```ts [TypeScript]
import { all, findByCode, findByIspb } from '@capibr/banks';

findByCode('001');
// {
//     ispb: '00000000',
//     shortName: 'BCO DO BRASIL S.A.',
//     code: '001',
//     compe: true,
//     mainAccess: 'RSFN',
//     fullName: 'Banco do Brasil S.A.',
//     startDate: '2002-04-22',
// }

findByCode(341)?.shortName; // 'ITAÚ UNIBANCO S.A.'
findByCode(' 1 ')?.ispb; // '00000000', espaços saem e zeros completam à esquerda
findByCode('999'); // null, nenhum participante tem esse código

findByIspb('60701190')?.code; // '341'
findByIspb(208)?.shortName; // 'BRB - BCO DE BRASILIA S.A.'
findByIspb('00038121')?.code; // null, o Selic não tem código de três dígitos

all().length; // 473
```

```php [PHP]
use Capibr\Banks\Banks;

$bank = Banks::findByCode('001');
$bank?->ispb;       // '00000000'
$bank?->shortName;  // 'BCO DO BRASIL S.A.'
$bank?->fullName;   // 'Banco do Brasil S.A.'
$bank?->compe;      // true
$bank?->mainAccess; // 'RSFN'
$bank?->startDate;  // '2002-04-22'

Banks::findByCode(341)?->shortName; // 'ITAÚ UNIBANCO S.A.'
Banks::findByCode(' 1 ')?->ispb;    // '00000000', espaços saem e zeros completam à esquerda
Banks::findByCode('999');           // null, nenhum participante tem esse código

Banks::findByIspb('60701190')?->code;   // '341'
Banks::findByIspb(208)?->shortName;     // 'BRB - BCO DE BRASILIA S.A.'
Banks::findByIspb('00038121')?->code;   // null, o Selic não tem código de três dígitos

count(Banks::all()); // 473
```

```python [Python]
from capibr import banks

bank = banks.find_by_code("001")
bank.ispb  # '00000000'
bank.short_name  # 'BCO DO BRASIL S.A.'
bank.full_name  # 'Banco do Brasil S.A.'
bank.compe  # True
bank.main_access  # 'RSFN'
bank.start_date  # datetime.date(2002, 4, 22)
bank.to_dict()["startDate"]  # '2002-04-22', as chaves do TypeScript

banks.find_by_code(341).short_name  # 'ITAÚ UNIBANCO S.A.'
banks.find_by_code(" 1 ").ispb  # '00000000', espaços saem e zeros completam à esquerda
banks.find_by_code("999")  # None, nenhum participante tem esse código

banks.find_by_ispb("60701190").code  # '341'
banks.find_by_ispb(208).short_name  # 'BRB - BCO DE BRASILIA S.A.'
banks.find_by_ispb("00038121").code  # None, o Selic não tem código de três dígitos

len(banks.all())  # 473
```

```java [Java]
import io.github.capibr.banks.Bank;
import io.github.capibr.banks.Banks;

Bank bank = Banks.findByCode("001").orElseThrow();
bank.ispb();       // "00000000"
bank.shortName();  // "BCO DO BRASIL S.A."
bank.fullName();   // "Banco do Brasil S.A."
bank.compe();      // true
bank.mainAccess(); // "RSFN"
bank.startDate();  // 2002-04-22 (LocalDate)

Banks.findByCode(341).orElseThrow().shortName(); // "ITAÚ UNIBANCO S.A."
Banks.findByCode(" 1 ").orElseThrow().ispb();    // "00000000", espaços saem e zeros completam à esquerda
Banks.findByCode("999");                         // Optional.empty, nenhum participante tem esse código

Banks.findByIspb("60701190").orElseThrow().code(); // "341"
Banks.findByIspb(208).orElseThrow().shortName();   // "BRB - BCO DE BRASILIA S.A."
Banks.findByIspb("00038121").orElseThrow().code(); // null, o Selic não tem código de três dígitos

Banks.all().size(); // 473
```

:::

## O que vem em `Bank`

| Campo (TypeScript, PHP e Java) | Python        | O que é                                                                                                                                       |
| ------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `ispb`                         | `ispb`        | O ISPB de 8 dígitos, o identificador do participante no Sistema de Pagamentos Brasileiro.                                                     |
| `shortName`                    | `short_name`  | O nome reduzido, como a lista o traz (caixa, acentos e espaços repetidos incluídos).                                                          |
| `fullName`                     | `full_name`   | O nome extenso, também como a lista o traz.                                                                                                   |
| `code`                         | `code`        | O código de três dígitos (`Número_Código`), ou nulo para os 10 participantes que não têm um ([veja abaixo](#os-10-participantes-sem-codigo)). |
| `compe`                        | `compe`       | `true` quando o participante está na Compe (`Participa_da_Compe` é `Sim`).                                                                    |
| `mainAccess`                   | `main_access` | O acesso principal ao STR: `'RSFN'` ou `'Internet'`.                                                                                          |
| `startDate`                    | `start_date`  | O início da operação: texto `AAAA-MM-DD` em TypeScript e PHP, `datetime.date` em Python e `LocalDate` em Java.                                |

Em PHP, `Bank` é imutável (`readonly`) e `toArray()` dá as chaves do TypeScript. Em Python, é uma
dataclass congelada, e `to_dict()` dá as chaves em camelCase e a data `AAAA-MM-DD`. Em Java, é um
record, e `toMap()` dá as chaves e a data do TypeScript.

## Os 10 participantes sem código

A lista do Banco Central marca com `n/a` ou `0` os participantes que não têm código de três
dígitos: os sistemas do próprio Banco Central e as câmaras e infraestruturas do mercado financeiro.
Neles, `code` é nulo. Eles só são achados pelo ISPB; `findByCode('0')` e `findByCode('000')` não
acham ninguém.

| ISPB       | Nome reduzido |
| ---------- | ------------- |
| `00038121` | Selic         |
| `00038166` | Bacen         |
| `02992335` | CIP SA Siloc  |
| `04391007` | CIP SA Sitraf |
| `23399607` | CERC S.A.     |
| `28719664` | Balcão B3     |
| `29011780` | CIP SA C3     |
| `30498377` | CSDBR         |
| `54641030` | Câmara B3     |
| `60934221` | Câmbio B3     |

Os outros 463 participantes têm código. Os casos de
[`banks.json`](https://github.com/capibr/br/blob/main/spec/banks.json) (43 buscas por código e 33
por ISPB, com o primeiro e o último da lista) são os que as quatro linguagens precisam responder
igual.

## Fonte e data de referência

Banco Central do Brasil, Lista de Participantes do STR (`ParticipantesSTR.csv`), em
[dadosabertos.bcb.gov.br](https://dadosabertos.bcb.gov.br/dataset/lista-de-participantes-do-str).
A lista não traz número de versão nem ato; a data de referência é **24/12/2026**, o dia em que o
arquivo foi baixado (a entrada mais recente começou a operar em 14/12/2026). São 473
participantes, 463 com código de três dígitos.

O Banco Central atualiza a lista quando entra ou sai um participante. Quando isso acontece, a
tabela do pacote é gerada de novo, nas quatro linguagens de uma vez, e sai numa versão nova.
