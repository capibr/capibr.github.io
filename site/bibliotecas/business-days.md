---
description: '@capibr/business-days, capibr/business-days, capibr-business-days e io.github.capibr:capibr-business-days: confere, soma e conta dias úteis no Brasil, com os feriados nacionais, os do estado e, se você quiser, os pontos facultativos federais, em TypeScript, PHP, Python e Java.'
---

# business-days <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="business-days" />

Dias úteis no Brasil: confere se um dia é útil, soma e subtrai dias úteis e conta os dias úteis
entre duas datas, com os feriados nacionais, os do estado e, se você quiser, os pontos
facultativos federais. Os feriados vêm do [`holidays`](/bibliotecas/holidays), com as mesmas
regras, fontes e limites.

| Linguagem               | Pacote                                                                                                                 | Requisito   | Código-fonte                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/business-days`](https://www.npmjs.com/package/@capibr/business-days)                                         | Node.js 22  | [packages/js/business-days](https://github.com/capibr/br/tree/main/packages/js/business-days)         |
| PHP                     | [`capibr/business-days`](https://packagist.org/packages/capibr/business-days)                                          | PHP 8.3     | [packages/php/business-days](https://github.com/capibr/br/tree/main/packages/php/business-days)       |
| Python                  | [`capibr-business-days`](https://pypi.org/project/capibr-business-days/)                                               | Python 3.10 | [packages/python/business-days](https://github.com/capibr/br/tree/main/packages/python/business-days) |
| Java                    | [`io.github.capibr:capibr-business-days`](https://central.sonatype.com/artifact/io.github.capibr/capibr-business-days) | Java 17     | [packages/java/business-days](https://github.com/capibr/br/tree/main/packages/java/business-days)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [calculadora online](/ferramentas/#business-days),
que roda este mesmo código.

::: warning Não é prazo processual nem bancário
Este pacote não decide prazos processuais nem bancários: cada tribunal e o Banco Central têm
calendários próprios, com recessos e feriados que não estão aqui. Feriados municipais também não
entram.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/business-days
```

```sh [composer]
composer require capibr/business-days
```

```sh [pip]
pip install capibr-business-days
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-business-days</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-business-days:0.1.0")
```

:::

O pacote depende só do `holidays`, que vem junto na instalação.

## API em um relance

| O que              | TypeScript                                 | PHP                                                               | Python                                                            | Java                                                               | Devolve                                                          |
| ------------------ | ------------------------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| É dia útil?        | `isBusinessDay(date, options)`             | `BusinessDays::isBusinessDay($date, $uf, $optional)`              | `business_days.is_business_day(date, uf=, optional=)`             | `BusinessDays.isBusinessDay(date, BusinessDayOptions)`             | `boolean`                                                        |
| Somar dias úteis   | `addBusinessDays(date, amount, options)`   | `BusinessDays::addBusinessDays($date, $amount, $uf, $optional)`   | `business_days.add_business_days(date, amount, uf=, optional=)`   | `BusinessDays.addBusinessDays(date, amount, BusinessDayOptions)`   | a data `amount` dias úteis depois de `date` (antes, se negativo) |
| Contar dias úteis  | `businessDaysBetween(start, end, options)` | `BusinessDays::businessDaysBetween($start, $end, $uf, $optional)` | `business_days.business_days_between(start, end, uf=, optional=)` | `BusinessDays.businessDaysBetween(start, end, BusinessDayOptions)` | os dias úteis de `start` até `end` (negativo se `end` vem antes) |
| O próximo dia útil | `nextBusinessDay(date, options)`           | `BusinessDays::nextBusinessDay($date, $uf, $optional)`            | `business_days.next_business_day(date, uf=, optional=)`           | `BusinessDays.nextBusinessDay(date, BusinessDayOptions)`           | o primeiro dia útil depois de `date`                             |

`date`, `start` e `end` são textos `yyyy-mm-dd` ou datas (`Date` no TypeScript,
`DateTimeInterface` no PHP, `datetime.date` no Python e `LocalDate` no Java), lidos pelo dia do
calendário. As datas devolvidas são textos `yyyy-mm-dd` no TypeScript e no PHP, `datetime.date`
no Python e `LocalDate` no Java. As opções são `uf` (a sigla
do estado, pela [regra de UF](/bibliotecas/core#a-regra-de-uf): `' sp '` vale `'SP'`, mas `'S P'` não) e `optional` (`true` fecha também os
pontos facultativos; o padrão é `false`). No TypeScript elas vêm num objeto; no PHP são
argumentos, e dá para passar só uma pelo nome: `BusinessDays::isBusinessDay($d, optional: true)`.
No Python são argumentos nomeados (`uf="SP"`, `optional=True`); no Java, um
`BusinessDayOptions` (`BusinessDayOptions.defaults().withUf("SP")`).

## É dia útil?

Dia útil é de segunda a sexta-feira, fora dos feriados nacionais e, com `uf`, dos feriados do
estado. Com `optional`, os pontos facultativos federais (segunda e terça de Carnaval e Corpus
Christi) também deixam de ser dias úteis.

::: code-group

```ts [TypeScript]
import { isBusinessDay } from '@capibr/business-days';

isBusinessDay('2026-12-25'); // false (Natal)
isBusinessDay('2026-02-16'); // true (Carnaval é ponto facultativo)
isBusinessDay('2026-02-16', { optional: true }); // false
isBusinessDay('2026-07-09', { uf: 'SP' }); // false
```

```php [PHP]
use Capibr\BusinessDays\BusinessDays;

BusinessDays::isBusinessDay('2026-12-25');                 // false
BusinessDays::isBusinessDay('2026-02-16', optional: true); // false
BusinessDays::isBusinessDay('2026-07-09', 'SP');           // false
```

```python [Python]
from capibr import business_days

business_days.is_business_day("2026-12-25")                 # False (Natal)
business_days.is_business_day("2026-02-16")                 # True (Carnaval é ponto facultativo)
business_days.is_business_day("2026-02-16", optional=True)  # False
business_days.is_business_day("2026-07-09", uf="SP")        # False
```

```java [Java]
import io.github.capibr.businessdays.BusinessDayOptions;
import io.github.capibr.businessdays.BusinessDays;

BusinessDays.isBusinessDay("2026-12-25"); // false (Natal)
BusinessDays.isBusinessDay("2026-02-16"); // true (Carnaval é ponto facultativo)
BusinessDays.isBusinessDay("2026-02-16", BusinessDayOptions.defaults().withOptional(true)); // false
BusinessDays.isBusinessDay("2026-07-09", BusinessDayOptions.defaults().withUf("SP"));       // false
```

:::

## Somar e subtrair

Somar `n` dias úteis anda dia a dia a partir de `date`, sem contar `date`, e para no `n`-ésimo dia
útil; com `n` negativo, anda para trás. `n = 0` devolve `date` como veio, mesmo num sábado.

::: code-group

```ts [TypeScript]
import { addBusinessDays, nextBusinessDay } from '@capibr/business-days';

addBusinessDays('2026-12-24', 1); // '2026-12-28' (Natal e fim de semana no meio)
addBusinessDays('2026-12-31', 1); // '2027-01-04' (1º de janeiro é feriado)
addBusinessDays('2026-01-02', 10); // '2026-01-16'
addBusinessDays('2026-02-19', -1, { optional: true }); // '2026-02-18'
addBusinessDays('2026-01-03', 0); // '2026-01-03' (um sábado, como veio)
nextBusinessDay('2026-04-02'); // '2026-04-06' (Sexta-feira Santa no meio)
```

```php [PHP]
use Capibr\BusinessDays\BusinessDays;

BusinessDays::addBusinessDays('2026-12-31', 1);                   // '2027-01-04'
BusinessDays::addBusinessDays('2026-02-19', -1, optional: true);  // '2026-02-18'
BusinessDays::nextBusinessDay('2026-04-02');                      // '2026-04-06'
```

```python [Python]
from capibr import business_days

business_days.add_business_days("2026-12-24", 1)  # datetime.date(2026, 12, 28) (Natal e fim de semana)
business_days.add_business_days("2026-12-31", 1)  # datetime.date(2027, 1, 4) (1º de janeiro é feriado)
business_days.add_business_days("2026-01-02", 10)                 # datetime.date(2026, 1, 16)
business_days.add_business_days("2026-02-19", -1, optional=True)  # datetime.date(2026, 2, 18)
business_days.add_business_days("2026-01-03", 0)  # datetime.date(2026, 1, 3) (um sábado, como veio)
business_days.next_business_day("2026-04-02")  # datetime.date(2026, 4, 6) (Sexta-feira Santa no meio)
```

```java [Java]
import io.github.capibr.businessdays.BusinessDayOptions;
import io.github.capibr.businessdays.BusinessDays;

BusinessDays.addBusinessDays("2026-12-24", 1);  // 2026-12-28 (Natal e fim de semana no meio)
BusinessDays.addBusinessDays("2026-12-31", 1);  // 2027-01-04 (1º de janeiro é feriado)
BusinessDays.addBusinessDays("2026-01-02", 10); // 2026-01-16
BusinessDays.addBusinessDays("2026-02-19", -1, BusinessDayOptions.defaults().withOptional(true));
// 2026-02-18
BusinessDays.addBusinessDays("2026-01-03", 0); // 2026-01-03 (um sábado, como veio)
BusinessDays.nextBusinessDay("2026-04-02");    // 2026-04-06 (Sexta-feira Santa no meio)
```

:::

## Contar

Contar de `start` até `end` anda de `start` em direção a `end` e conta os dias úteis em que pisa,
sem contar `start` e contando `end`; para trás, o resultado é negativo. Assim
`businessDaysBetween(d, addBusinessDays(d, n))` é sempre `n`.

::: code-group

```ts [TypeScript]
import { addBusinessDays, businessDaysBetween } from '@capibr/business-days';

businessDaysBetween('2026-01-01', '2026-12-31'); // 252
businessDaysBetween('2026-01-01', '2026-12-31', { uf: 'SP' }); // 251
businessDaysBetween('2026-12-31', '2026-01-01'); // -251
businessDaysBetween('2026-01-02', addBusinessDays('2026-01-02', 10)); // 10
```

```php [PHP]
use Capibr\BusinessDays\BusinessDays;

BusinessDays::businessDaysBetween('2026-01-01', '2026-12-31');       // 252
BusinessDays::businessDaysBetween('2026-01-01', '2026-12-31', 'SP'); // 251
```

```python [Python]
from capibr import business_days

business_days.business_days_between("2026-01-01", "2026-12-31")  # 252
business_days.business_days_between("2026-01-01", "2026-12-31", uf="SP")  # 251
business_days.business_days_between("2026-12-31", "2026-01-01")  # -251
business_days.business_days_between("2026-01-02", business_days.add_business_days("2026-01-02", 10))  # 10
```

```java [Java]
import io.github.capibr.businessdays.BusinessDayOptions;
import io.github.capibr.businessdays.BusinessDays;

BusinessDays.businessDaysBetween("2026-01-01", "2026-12-31"); // 252
BusinessDays.businessDaysBetween("2026-01-01", "2026-12-31", BusinessDayOptions.defaults().withUf("SP"));
// 251
BusinessDays.businessDaysBetween("2026-12-31", "2026-01-01"); // -251
BusinessDays.businessDaysBetween(
        java.time.LocalDate.parse("2026-01-02"), BusinessDays.addBusinessDays("2026-01-02", 10)); // 10
```

:::

A ida conta 252 e a volta conta -251 porque a contagem nunca inclui o ponto de partida: na ida,
o 1º de janeiro (feriado) fica de fora e o 31 de dezembro entra; na volta, o 31 de dezembro fica
de fora e o 1º de janeiro, que não é dia útil, não soma nada.

## Datas e erros

As datas são datas de calendário (sem hora e sem fuso): as contas são feitas em UTC, então o fuso
da máquina nunca muda o dia. A virada do ano e os anos bissextos seguem o calendário gregoriano.

Data inválida, ano fora de 1950 a 9999 (inclusive ao somar) e UF desconhecida lançam `RangeError` no
TypeScript, `InvalidArgumentException` no PHP, `ValueError` no Python e `IllegalArgumentException`
no Java; `amount` que não é inteiro lança `TypeError` (no Java, `amount` é um `int`).

::: code-group

```ts [TypeScript]
import { addBusinessDays, isBusinessDay } from '@capibr/business-days';

isBusinessDay('2026/01/02'); // RangeError: a data é yyyy-mm-dd
isBusinessDay('2026-01-02', { uf: 'ZZ' }); // RangeError: UF desconhecida
addBusinessDays('2026-01-02', 1.5); // TypeError: The amount of business days must be an integer.
addBusinessDays('9999-12-30', 2); // RangeError: passa do ano 9999
```

```php [PHP]
use Capibr\BusinessDays\BusinessDays;

BusinessDays::addBusinessDays('2026-01-02', 1, 'ZZ'); // InvalidArgumentException
```

```python [Python]
from capibr import business_days

business_days.is_business_day("2026/01/02")           # ValueError: a data é yyyy-mm-dd
business_days.is_business_day("2026-01-02", uf="ZZ")  # ValueError: UF desconhecida
business_days.add_business_days("2026-01-02", 1.5)  # TypeError: The amount of business days must be an integer.
business_days.add_business_days("9999-12-30", 2)      # ValueError: passa do ano 9999
```

```java [Java]
import io.github.capibr.businessdays.BusinessDayOptions;
import io.github.capibr.businessdays.BusinessDays;

BusinessDays.isBusinessDay("2026/01/02"); // IllegalArgumentException: a data é yyyy-mm-dd
BusinessDays.isBusinessDay("2026-01-02", BusinessDayOptions.defaults().withUf("ZZ"));
// IllegalArgumentException: UF desconhecida
BusinessDays.addBusinessDays("9999-12-30", 2); // IllegalArgumentException: passa do ano 9999
// a quantidade é um int, então 1.5 nem compila
```

:::

Os casos de [`business-days.json`](https://github.com/capibr/br/blob/main/spec/business-days.json)
conferem cada função com o calendário federal de 2026, a virada do ano, os anos bissextos, os
estados e os erros, e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente
essas respostas.

## Fontes

- Os feriados e as fontes de cada um estão no [`holidays`](/bibliotecas/holidays#fontes).
- [Calendário federal de 2026](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026)
  (Portaria MGI nº 11.460/2025), usado nos casos de teste de 2026.
