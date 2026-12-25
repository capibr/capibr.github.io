---
description: '@capibr/holidays, capibr/holidays, capibr-holidays e io.github.capibr:capibr-holidays: feriados nacionais e estaduais do Brasil e pontos facultativos federais, de 1950 a 9999, com a base legal de cada data, em TypeScript, PHP, Python e Java.'
---

# holidays <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="holidays" />

Feriados nacionais e estaduais do Brasil e pontos facultativos federais, para qualquer ano de 1950
a 9999. Funciona offline: as datas fixas vêm da lei de cada feriado e as móveis (Carnaval,
Sexta-feira Santa, Corpus Christi) são contadas a partir da Páscoa. Cada data traz o nome, o tipo
e a base legal. Para somar e contar dias úteis em cima destes feriados, use o
[`business-days`](/bibliotecas/business-days).

| Linguagem               | Pacote                                                                                                       | Requisito   | Código-fonte                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/holidays`](https://www.npmjs.com/package/@capibr/holidays)                                         | Node.js 22  | [packages/js/holidays](https://github.com/capibr/br/tree/main/packages/js/holidays)         |
| PHP                     | [`capibr/holidays`](https://packagist.org/packages/capibr/holidays)                                          | PHP 8.3     | [packages/php/holidays](https://github.com/capibr/br/tree/main/packages/php/holidays)       |
| Python                  | [`capibr-holidays`](https://pypi.org/project/capibr-holidays/)                                               | Python 3.10 | [packages/python/holidays](https://github.com/capibr/br/tree/main/packages/python/holidays) |
| Java                    | [`io.github.capibr:capibr-holidays`](https://central.sonatype.com/artifact/io.github.capibr/capibr-holidays) | Java 17     | [packages/java/holidays](https://github.com/capibr/br/tree/main/packages/java/holidays)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [lista de feriados online](/ferramentas/#holidays),
que roda este mesmo código. O pacote não tem dependências, nem mesmo o `core`.

::: info Feriados municipais não entram
O pacote traz os feriados nacionais, os estaduais que uma fonte oficial confirma e os pontos
facultativos federais que caem em data calculável. Os feriados de cada município, os recessos dos
tribunais e as transferências de data feitas por decreto a cada ano ficam de fora.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/holidays
```

```sh [composer]
composer require capibr/holidays
```

```sh [pip]
pip install capibr-holidays
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-holidays</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-holidays:0.1.0")
```

:::

## API em um relance

| O que              | TypeScript                   | PHP                                            | Python                                        | Java                                         | Devolve                                                                             |
| ------------------ | ---------------------------- | ---------------------------------------------- | --------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| Os feriados do ano | `holidays(year, { uf })`     | `Holidays::holidays($year, $uf)`               | `holidays.holidays(year, uf=)`                | `Holidays.holidays(year, uf)`                | as datas do ano em ordem, com os pontos facultativos; com `uf`, as do estado também |
| É feriado?         | `isHoliday(date, options)`   | `Holidays::isHoliday($date, $uf, $optional)`   | `holidays.is_holiday(date, uf=, optional=)`   | `Holidays.isHoliday(date, HolidayOptions)`   | `true` em feriado nacional ou do estado; ponto facultativo só com `optional`        |
| O próximo feriado  | `nextHoliday(date, options)` | `Holidays::nextHoliday($date, $uf, $optional)` | `holidays.next_holiday(date, uf=, optional=)` | `Holidays.nextHoliday(date, HolidayOptions)` | o primeiro feriado depois de `date` (a própria data não conta)                      |
| A Páscoa           | `easter(year)`               | `Holidays::easter($year)`                      | `holidays.easter(year)`                       | `Holidays.easter(year)`                      | o domingo de Páscoa, `yyyy-mm-dd`                                                   |
| As 27 UFs          | `UFS`                        | `Holidays::UFS`                                | `holidays.UFS`                                | `Holidays.UFS`                               | as siglas, em ordem alfabética                                                      |

`date` é um texto `yyyy-mm-dd` ou uma data (`Date` no TypeScript, `DateTimeInterface` no PHP,
`datetime.date` no Python e `LocalDate` no Java), lido pelo dia do calendário. `uf` segue a
[regra de UF](/bibliotecas/core#a-regra-de-uf) de todos os pacotes (`' sp '` vale `'SP'`, mas `'S P'` não). No TypeScript as opções vêm num objeto (`{ uf,
optional }`); no PHP são argumentos, e dá para passar só uma delas pelo nome:
`Holidays::isHoliday('2026-02-17', optional: true)`. No Python são argumentos nomeados (`uf="SP"`,
`optional=True`); no Java, um `HolidayOptions` (`HolidayOptions.defaults().withOptional(true)`). As
datas devolvidas são textos `yyyy-mm-dd` no TypeScript e no PHP, `datetime.date` no Python e
`LocalDate` no Java.

## É feriado?

`isHoliday()` diz se a data é feriado nacional ou, com `uf`, feriado do estado. Ponto facultativo
(como o Carnaval) não é feriado e só conta com `optional`.

::: code-group

```ts [TypeScript]
import { isHoliday } from '@capibr/holidays';

isHoliday('2026-04-21'); // true (Tiradentes)
isHoliday('2026-02-17'); // false (Carnaval é ponto facultativo)
isHoliday('2026-02-17', { optional: true }); // true
isHoliday('2026-07-09', { uf: 'SP' }); // true (Revolução Constitucionalista)
isHoliday('2026-11-20'); // true (Consciência Negra, nacional desde 2024)
isHoliday('2023-11-20'); // false
isHoliday(new Date(2026, 11, 25)); // true (um Date vale pelo dia local)
```

```php [PHP]
use Capibr\Holidays\Holidays;

Holidays::isHoliday('2026-04-21');                  // true
Holidays::isHoliday('2026-02-17', optional: true);  // true
Holidays::isHoliday('2026-07-09', 'SP');            // true
Holidays::isHoliday(new DateTimeImmutable('2026-12-25')); // true
```

```python [Python]
import datetime

from capibr import holidays

holidays.is_holiday("2026-04-21")                 # True (Tiradentes)
holidays.is_holiday("2026-02-17")                 # False (Carnaval é ponto facultativo)
holidays.is_holiday("2026-02-17", optional=True)  # True
holidays.is_holiday("2026-07-09", uf="SP")        # True (Revolução Constitucionalista)
holidays.is_holiday("2026-11-20")                 # True (Consciência Negra, nacional desde 2024)
holidays.is_holiday("2023-11-20")                 # False
holidays.is_holiday(datetime.date(2026, 12, 25))  # True (também aceita um date)
```

```java [Java]
import io.github.capibr.holidays.Holidays;
import io.github.capibr.holidays.HolidayOptions;
import java.time.LocalDate;

Holidays.isHoliday("2026-04-21");                                               // true (Tiradentes)
Holidays.isHoliday("2026-02-17"); // false (Carnaval é ponto facultativo)
Holidays.isHoliday("2026-02-17", HolidayOptions.defaults().withOptional(true)); // true
Holidays.isHoliday("2026-07-09", HolidayOptions.defaults().withUf("SP"));
// true (Revolução Constitucionalista)
Holidays.isHoliday("2026-11-20");               // true (Consciência Negra, nacional desde 2024)
Holidays.isHoliday("2023-11-20");               // false
Holidays.isHoliday(LocalDate.of(2026, 12, 25)); // true (também aceita um LocalDate)
```

:::

## Os feriados do ano e o próximo

`holidays()` devolve todas as datas do ano em ordem, com os pontos facultativos; com `uf`, os
feriados do estado entram também. Cada data é um `Holiday` com `date` (`yyyy-mm-dd`), `name`,
`type` (`'national'`, `'state'` ou `'optional'`), `uf` (a sigla de um feriado estadual, `null`
nos nacionais) e `law` (a base legal). Quando duas regras caem no mesmo dia, fica uma entrada só:
o feriado nacional vence o estadual, que vence o ponto facultativo. `nextHoliday()` devolve o
primeiro feriado depois da data, com as mesmas regras de `isHoliday()`.

::: code-group

```ts [TypeScript]
import { easter, holidays, nextHoliday } from '@capibr/holidays';

holidays(2026, { uf: 'ES' }).map((h) => `${h.date} ${h.type} ${h.name}`);
// [
//   '2026-01-01 national Confraternização Universal',
//   '2026-02-16 optional Carnaval (segunda-feira)',
//   '2026-02-17 optional Carnaval (terça-feira)',
//   '2026-04-03 national Paixão de Cristo (Sexta-feira Santa)',
//   '2026-04-13 state Nossa Senhora da Penha',
//   '2026-04-21 national Tiradentes',
//   ...
// ]

nextHoliday('2026-12-23');
// { date: '2026-12-25', name: 'Natal', type: 'national', uf: null,
//   law: 'Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)' }

nextHoliday('2026-02-01', { optional: true }).name; // 'Carnaval (segunda-feira)'
easter(2026); // '2026-04-05'
```

```php [PHP]
use Capibr\Holidays\Holidays;
use Capibr\Holidays\HolidayType;

count(Holidays::holidays(2026, 'ES')); // 14

$christmas = Holidays::nextHoliday('2026-12-23');
$christmas->date; // '2026-12-25'
$christmas->name; // 'Natal'
$christmas->type; // HolidayType::National
$christmas->dateTime(); // DateTimeImmutable do dia, à meia-noite

Holidays::easter(2026); // '2026-04-05'
```

```python [Python]
from capibr import holidays

[f"{h.date} {h.type} {h.name}" for h in holidays.holidays(2026, uf="ES")][:6]
# ['2026-01-01 national Confraternização Universal',
#  '2026-02-16 optional Carnaval (segunda-feira)',
#  '2026-02-17 optional Carnaval (terça-feira)',
#  '2026-04-03 national Paixão de Cristo (Sexta-feira Santa)',
#  '2026-04-13 state Nossa Senhora da Penha',
#  '2026-04-21 national Tiradentes']

christmas = holidays.next_holiday("2026-12-23")
christmas.date  # datetime.date(2026, 12, 25)
christmas.name  # 'Natal'
christmas.type  # 'national'
christmas.law   # 'Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)'

holidays.next_holiday("2026-02-01", optional=True).name  # 'Carnaval (segunda-feira)'
holidays.easter(2026)                                    # datetime.date(2026, 4, 5)
```

```java [Java]
import io.github.capibr.holidays.Holidays;
import io.github.capibr.holidays.Holiday;
import io.github.capibr.holidays.HolidayOptions;

for (Holiday h : Holidays.holidays(2026, "ES").subList(0, 6)) {
    System.out.println(h.date() + " " + h.type() + " " + h.name());
}
// 2026-01-01 national Confraternização Universal
// 2026-02-16 optional Carnaval (segunda-feira)
// ...

Holiday christmas = Holidays.nextHoliday("2026-12-23");
christmas.date(); // 2026-12-25 (LocalDate)
christmas.name(); // "Natal"
christmas.type(); // HolidayType.NATIONAL
christmas.law();  // "Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)"

Holidays.nextHoliday("2026-02-01", HolidayOptions.defaults().withOptional(true)).name();
// "Carnaval (segunda-feira)"
Holidays.easter(2026); // 2026-04-05 (LocalDate)
```

:::

No PHP, `type` é o enum `HolidayType` (`National`, `State` e `Optional`, com os valores
`'national'`, `'state'` e `'optional'`); no Java, o enum `HolidayType` (`NATIONAL`, `STATE` e
`OPTIONAL`). No Python, `type` é o próprio texto.

## Datas e erros

Todas as datas são do calendário gregoriano, sem hora e sem fuso horário: `'2026-04-21'` é o dia
21 de abril de 2026 em qualquer lugar. As contas são feitas em UTC, então o fuso da máquina nunca
muda o dia.

Data fora do formato, data que não existe (`'2026-02-30'`), ano fora de 1950 a 9999 e UF
desconhecida lançam `RangeError` no TypeScript, `InvalidArgumentException` no PHP, `ValueError` no
Python e `IllegalArgumentException` no Java; tipo errado lança `TypeError`. `nextHoliday()` sem
feriado até 9999 lança `RangeError` no TypeScript, `OutOfRangeException` no PHP, `ValueError` no
Python e `IllegalArgumentException` no Java.

::: code-group

```ts [TypeScript]
import { holidays, isHoliday } from '@capibr/holidays';

isHoliday('2026-02-30'); // RangeError: 2026-02-30 is not a calendar date.
holidays(1949); // RangeError: The year must be between 1950 and 9999, got 1949.
holidays(2026, { uf: 'XX' }); // RangeError: Unknown UF "XX".
```

```php [PHP]
use Capibr\Holidays\Holidays;

Holidays::isHoliday('2026-02-30'); // InvalidArgumentException
Holidays::holidays(1949);          // InvalidArgumentException
```

```python [Python]
from capibr import holidays

holidays.is_holiday("2026-02-30")  # ValueError: 2026-02-30 is not a calendar date.
holidays.holidays(1949)            # ValueError: The year must be between 1950 and 9999, got 1949.
holidays.holidays(2026, uf="XX")   # ValueError: Unknown UF 'XX'.
```

```java [Java]
import io.github.capibr.holidays.Holidays;

Holidays.isHoliday("2026-02-30"); // IllegalArgumentException: 2026-02-30 is not a calendar date.
Holidays.holidays(1949); // IllegalArgumentException: The year must be between 1950 and 9999, got 1949.
Holidays.holidays(2026, "XX");    // IllegalArgumentException: Unknown UF "XX".
```

:::

## Feriados nacionais e pontos facultativos

Cada regra vale a partir do ano em que a lei passou a valer: Tiradentes desde 1951 (Lei nº
1.266/1950), Nossa Senhora Aparecida desde 1980, Finados desde 2003 (Lei nº 10.607/2002) e o Dia
Nacional de Zumbi e da Consciência Negra desde 2024. A Páscoa segue o algoritmo de Meeus.

| Data       | Nome                                         | `type`     | Desde | Base legal                                                                                                                                                                                |
| ---------- | -------------------------------------------- | ---------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01/01      | Confraternização Universal                   | `national` | todos | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/542212/publicacao/34620063)                                                                  |
| Páscoa -48 | Carnaval (segunda-feira)                     | `optional` | todos | [Ponto facultativo federal (Portaria MGI nº 11.460/2025)](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026) |
| Páscoa -47 | Carnaval (terça-feira)                       | `optional` | todos | [Ponto facultativo federal (Portaria MGI nº 11.460/2025)](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026) |
| Páscoa -2  | Paixão de Cristo (Sexta-feira Santa)         | `national` | todos | [Lei nº 9.093/1995, art. 2º; feriado nacional na Portaria MGI nº 11.460/2025](https://planalto.gov.br/ccivil_03/leis/L9093.htm)                                                           |
| 21/04      | Tiradentes                                   | `national` | 1951  | [Lei nº 1.266/1950, art. 3º; Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://www.planalto.gov.br/ccivil_03/leis/l1266impressao.htm)                                     |
| 01/05      | Dia Mundial do Trabalho                      | `national` | todos | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/542212/publicacao/34620063)                                                                  |
| Páscoa +60 | Corpus Christi                               | `optional` | todos | [Ponto facultativo federal (Portaria MGI nº 11.460/2025)](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026) |
| 07/09      | Independência do Brasil                      | `national` | todos | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/542212/publicacao/34620063)                                                                  |
| 12/10      | Nossa Senhora Aparecida                      | `national` | 1980  | [Lei nº 6.802/1980, art. 1º](https://www2.camara.leg.br/legin/fed/lei/1980-1987/lei-6802-30-junho-1980-357065-publicacaooriginal-1-pl.html)                                               |
| 02/11      | Finados                                      | `national` | 2003  | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/552483/publicacao/15677132)                                                                  |
| 15/11      | Proclamação da República                     | `national` | todos | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/542212/publicacao/34620063)                                                                  |
| 20/11      | Dia Nacional de Zumbi e da Consciência Negra | `national` | 2024  | [Lei nº 14.759/2023, art. 1º](https://www2.camara.leg.br/legin/fed/lei/2023/lei-14759-21-dezembro-2023-795091-publicacaooriginal-170522-pl.html)                                          |
| 25/12      | Natal                                        | `national` | todos | [Lei nº 662/1949, art. 1º (redação da Lei nº 10.607/2002)](https://legis.senado.leg.br/norma/542212/publicacao/34620063)                                                                  |

Ponto facultativo não é feriado: é o dia em que o governo federal dispensa o expediente dos seus
órgãos. O pacote traz só os que caem em data calculável (segunda e terça de Carnaval e Corpus
Christi); a Quarta-feira de Cinzas (até as 14h), o Dia do Servidor Público (que a portaria anual
costuma mudar de dia) e as tardes de 24 e 31 de dezembro ficam de fora.

A Sexta-feira Santa é, pela Lei nº 9.093/1995, um feriado religioso declarado pelos municípios; o
calendário federal (Portaria MGI nº 11.460/2025) a trata como feriado nacional, e o pacote também.

## Feriados estaduais

Só entram feriados que uma fonte oficial confirma (portarias de feriados dos tribunais e decretos
estaduais, que citam a lei de cada data). A coluna "Desde" é o primeiro ano em que a regra vale:
quando a fonte dá a data em que a lei passou a valer, o ano sai dela; quando dá só o número e o ano
da lei, conta a partir do ano seguinte; e quando não cita lei com data, conta só a partir do
primeiro ano que a fonte confirma. Os anos anteriores não são afirmados.

| UF  | Data      | Nome                                                        | Desde | Base legal citada pela fonte                                                                                                                                                                                                                                                                 |
| --- | --------- | ----------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC  | 20/01     | Dia do Católico                                             | 2017  | [Lei estadual nº 3.137/2016 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                          |
| AC  | 23/01     | Dia do Evangélico                                           | 2005  | [Lei estadual nº 1.538/2004 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                          |
| AC  | 08/03     | Dia Internacional da Mulher                                 | 2002  | [Lei estadual nº 1.411/2001 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                          |
| AC  | 15/06     | Aniversário do Estado do Acre                               | 1965  | [Lei estadual nº 14/1964 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                             |
| AC  | 05/09     | Dia da Amazônia                                             | 1969  | [Lei estadual nº 243/1968 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                            |
| AC  | 17/11     | Tratado de Petrópolis                                       | 1966  | [Lei estadual nº 57/1965 (AC)](https://tjac.jus.br/wp-content/uploads/2024/12/Portaria_PRESI_TJAC_5792_2024.pdf)                                                                                                                                                                             |
| AL  | 24/06     | São João                                                    | 1994  | [Lei estadual nº 5.508/1993 (AL)](https://www.jfal.jus.br/noticias/6685/Portaria%20n.%20199-2025-feriados-2026.pdf)                                                                                                                                                                          |
| AL  | 29/06     | São Pedro                                                   | 1994  | [Lei estadual nº 5.509/1993 (AL)](https://www.jfal.jus.br/noticias/6685/Portaria%20n.%20199-2025-feriados-2026.pdf)                                                                                                                                                                          |
| AL  | 16/09     | Emancipação Política de Alagoas                             | 2026  | [Decreto estadual nº 106.093/2025 (AL); a fonte não cita lei](https://www.jfal.jus.br/noticias/6685/Portaria%20n.%20199-2025-feriados-2026.pdf)                                                                                                                                              |
| AP  | 19/03     | Dia de São José, Padroeiro do Estado do Amapá               | 2003  | [Lei estadual nº 667/2002 (AP)](https://sintse.tse.jus.br/documentos/2023/Out/31/diario-da-justica-eletronico-tres-destaques/portaria-no-244-2023-torna-publico-o-calendario-de-feriados-para-o-exercicio-de-2024-no-ambito-do-tr)                                                           |
| AP  | 15/05     | Dia de Cabralzinho                                          | 2018  | [Lei estadual nº 2.213/2017 (AP)](https://sintse.tse.jus.br/documentos/2023/Out/31/diario-da-justica-eletronico-tres-destaques/portaria-no-244-2023-torna-publico-o-calendario-de-feriados-para-o-exercicio-de-2024-no-ambito-do-tr)                                                         |
| AP  | 13/09     | Criação do Território Federal do Amapá                      | todos | [Decreto-Lei nº 5.812/1943, citado pelo TRE-AP](https://sintse.tse.jus.br/documentos/2023/Out/31/diario-da-justica-eletronico-tres-destaques/portaria-no-244-2023-torna-publico-o-calendario-de-feriados-para-o-exercicio-de-2024-no-ambito-do-tr)                                           |
| AP  | 20/11     | Dia da Consciência Negra                                    | 2008  | [Lei estadual nº 1.169/2007 (AP)](https://sintse.tse.jus.br/documentos/2023/Out/31/diario-da-justica-eletronico-tres-destaques/portaria-no-244-2023-torna-publico-o-calendario-de-feriados-para-o-exercicio-de-2024-no-ambito-do-tr)                                                         |
| AM  | 05/09     | Elevação do Amazonas à categoria de Província               | 2025  | [Feriado estadual (AM) no calendário do TRT-11 (RA 292/2018); a fonte não cita lei](https://portal.trt11.jus.br/index.php/sociedades/calendarios/calendario-susp/704-elevacao-do-amazonas-a-categoria-de-provincia-8)                                                                        |
| BA  | 02/07     | Independência da Bahia                                      | 1990  | [Constituição do Estado da Bahia, art. 6º, § 3º](https://www.tjba.jus.br/primeiravice/wp-content/uploads/2018/02/constituicaoestadualbahia.pdf)                                                                                                                                              |
| CE  | 25/03     | Data Magna do Ceará                                         | 2026  | [Constituição do Estado do Ceará, art. 18, parágrafo único; Lei nº 9.093/1995, art. 1º, II](https://sintse.tse.jus.br/documentos/2026/Abr/10/diario-da-justica-eletronico-tres-destaques/portaria-conjunta-no-3-2026-altera-o-anexo-da-portaria-conjunta-no-7-de-28-de-novembro-de-2025-que) |
| DF  | 30/11     | Dia do Evangélico                                           | 1996  | [Lei distrital nº 963/1995 (DF)](https://www.tjdft.jus.br/institucional/imprensa/noticias/2020/novembro/tjdft-tem-funcionamento-normal-no-dia-do-evangelico)                                                                                                                                 |
| ES  | Páscoa +8 | Nossa Senhora da Penha                                      | 2020  | [Lei estadual nº 11.010/2019 (ES), art. 1º](https://trf2.jus.br/sites/default/publico/2026-12/sei_2158850_portaria_pres_604_feriados-2027-na-sjes.pdf)                                                                                                                                       |
| MA  | 28/07     | Adesão do Maranhão à Independência                          | 1965  | [Lei estadual nº 2.457/1964 (MA), alterada pela Lei nº 10.520/2016](https://sintse.tse.jus.br/documentos/2025/Jan/22/diario-da-justica-eletronico-tres-destaques/portaria-no-1-2025-disciplina-os-dias-de-feriados-e-pontos-facultativos-no-ano-de-2025-no-ambito)                           |
| MT  | 20/11     | Dia da Consciência Negra                                    | 2003  | [Lei estadual nº 7.879/2002 (MT)](https://sintse.tse.jus.br/documentos/2025/Jan/8/diario-da-justica-eletronico-tres-destaques/portaria-no-493-2024-torna-publico-o-calendario-forense-oficial-do-ano-de-2025-no-ambito-da-justica)                                                           |
| MS  | 11/10     | Criação do Estado de Mato Grosso do Sul                     | 2025  | [Decreto estadual de feriados de 2025 (MS); a fonte não cita lei](https://agenciadenoticias.ms.gov.br/wp-content/uploads/2025/01/decreto-feriados.pdf)                                                                                                                                       |
| PA  | 15/08     | Adesão do Grão-Pará à Independência do Brasil               | 1997  | [Lei estadual nº 5.999/1996 (PA)](https://trf1.jus.br/sjpa/conteudo/SEI_22086919_Portaria_SJPA_Diref_17.pdf)                                                                                                                                                                                 |
| PB  | 05/08     | Data Magna do Estado da Paraíba                             | 2016  | [Lei estadual nº 10.601/2015 (PB), art. 1º](https://sintse.tse.jus.br/documentos/2023/Dez/1/diario-da-justica-eletronico-tres-destaques/portaria-no-359-2023-divulga-o-calendario-de-feriados-civis-da-justica-eleitoral-para-o-exercicio-de-2024)                                           |
| PE  | 06/03     | Data Magna de Pernambuco                                    | 2018  | [Lei estadual nº 16.241/2017 (PE)](https://www.tre-pe.jus.br/institucional/feriados)                                                                                                                                                                                                         |
| PI  | 19/10     | Dia do Piauí                                                | todos | [Lei estadual nº 176/1937 (PI)](https://sintse.tse.jus.br/documentos/2023/Dez/7/diario-da-justica-eletronico-tres-destaques/portaria-no-423-2023-institui-o-calendario-de-feriados-para-o-ano-de-2024-no-ambito-do-tribunal-regional-do-piaui)                                               |
| RJ  | 23/04     | Dia de São Jorge                                            | 2008  | [Lei estadual nº 5.198/2008 (RJ), art. 1º](https://trf2.jus.br/sites/default/publico/motivo-ato/2025-12/SEI_1420331_Portaria_PRES_844.pdf)                                                                                                                                                   |
| RN  | 03/10     | Dia dos Mártires de Cunhaú e Uruaçu                         | 2007  | [Lei estadual nº 8.913/2006 (RN)](https://atos.tjrn.jus.br/files/original111309202501166788e9c5e0a1e.pdf)                                                                                                                                                                                    |
| RS  | 20/09     | Revolução Farroupilha                                       | 1996  | [Lei nº 9.093/1995, art. 1º, II; Decreto estadual nº 36.180/1995 (RS)](https://www.trt4.jus.br/portais/documento-ato/1066534/Portaria%2013%20-%20Calend%C3%A1rio%20Oficial%20de%202027.pdf)                                                                                                  |
| RO  | 04/01     | Instalação do Estado de Rondônia                            | 2011  | [Lei estadual nº 2.291/2010 (RO)](https://sintse.tse.jus.br/documentos/2025/Jan/10/diario-da-justica-eletronico-tres-destaques/portaria-no-9-2025-estabelece-o-calendario-de-feriados-e-pontos-facultativos-no-ambito-da-justica)                                                            |
| RR  | 05/10     | Data Magna do Estado de Roraima                             | 2025  | [Constituição do Estado de Roraima, art. 9º; Lei nº 9.093/1995, art. 1º, II](https://sintse.tse.jus.br/documentos/2025/Jan/7/diario-da-justica-eletronico-tres-destaques/portaria-no-331-2024-dispoe-sobre-os-feriados-e-os-pontos-facultativos-do-exercicio-2025-no-ambito)                 |
| SP  | 09/07     | Revolução Constitucionalista de 1932 (Data Magna do Estado) | 1998  | [Lei estadual nº 9.497/1997 (SP); Lei nº 9.093/1995](https://sintse.tse.jus.br/documentos/2025/Dez/1/diario-da-justica-eletronico-tres-destaques/portaria-no-261-2025-no-exercicio-de-2026-nao-havera-expediente-no-ambito-da-justica-eleitoral-de)                                          |
| SE  | 08/07     | Emancipação Política de Sergipe                             | 2026  | [Constituição do Estado de Sergipe, art. 269](https://sintse.tse.jus.br/documentos/2025/Ago/29/diario-da-justica-eletronico-tres-destaques/portaria-normativa-conjunta-no-27-2025-divulga-o-calendario-relativo-ao-ano-de-2026)                                                              |
| TO  | 15/08     | Dia do Senhor do Bonfim                                     | 2025  | [Lei estadual nº 4.509/2024 (TO)](https://trf1.jus.br/sjto/conteudo/impressos/1697-Portaria_SJTO_Diref_21993179.pdf)                                                                                                                                                                         |
| TO  | 08/09     | Nossa Senhora da Natividade, Padroeira do Tocantins         | 1994  | [Lei estadual nº 627/1993 (TO)](https://trf1.jus.br/sjto/conteudo/impressos/1697-Portaria_SJTO_Diref_21993179.pdf)                                                                                                                                                                           |
| TO  | 05/10     | Criação do Estado do Tocantins                              | 1990  | [Lei estadual nº 98/1989 (TO)](https://trf1.jus.br/sjto/conteudo/impressos/1697-Portaria_SJTO_Diref_21993179.pdf)                                                                                                                                                                            |

Ficaram de fora, por falta de confirmação numa fonte oficial:

- **GO, MG, PR e SC**: nenhum feriado estadual próprio confirmado. Em MG a data magna (21 de abril)
  coincide com Tiradentes; em PR o 19 de dezembro não é feriado estadual (o TRE-PR não o lista); em
  SC as comemorações de 11 de agosto vão para o domingo seguinte, e o 25 de novembro era um projeto
  de lei em 2026. O Dia do Servidor Público de GO e de outros estados vale só para os servidores e
  não entra.
- **Outras datas** que circulam em listas: São José (19/3) no Ceará, 15/8 no Ceará, Carnaval como
  feriado no Rio de Janeiro, 7/8 no Rio Grande do Norte, Dia do Evangélico em Rondônia (18/6) e em
  Alagoas (30/11), São Tiago (25/7) no Amapá e Autonomia (18/3) no Tocantins.
- **Transferências**: a Lei nº 2.126/2009 do Acre deixa o decreto anual mudar a data de feriados
  estaduais (em 2026, o Dia do Católico foi para 22 de janeiro). O pacote traz a data da lei, não a
  transferência de cada ano.

Feriados municipais não entram.

Os casos de [`holidays.json`](https://github.com/capibr/br/blob/main/spec/holidays.json) conferem os
feriados de anos inteiros (com e sem estado), as datas que entram e saem por lei, os anos limite e
os erros, e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente essas
respostas.

## Fontes

Lidas em 23/12/2026. Cada linha das tabelas acima leva à fonte da sua regra.

- Lei nº 662/1949 e Lei nº 10.607/2002, no
  [Senado Federal](https://legis.senado.leg.br/norma/542212/publicacao/34620063).
- [Lei nº 1.266/1950](https://www.planalto.gov.br/ccivil_03/leis/l1266impressao.htm) (Tiradentes).
- [Lei nº 6.802/1980](https://www2.camara.leg.br/legin/fed/lei/1980-1987/lei-6802-30-junho-1980-357065-publicacaooriginal-1-pl.html)
  (Nossa Senhora Aparecida).
- [Lei nº 9.093/1995](https://planalto.gov.br/ccivil_03/leis/L9093.htm) (feriados civis e
  religiosos).
- [Lei nº 14.759/2023](https://www2.camara.leg.br/legin/fed/lei/2023/lei-14759-21-dezembro-2023-795091-publicacaooriginal-170522-pl.html)
  (Dia Nacional de Zumbi e da Consciência Negra).
- [Calendário federal de 2026](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026)
  (Portaria MGI nº 11.460/2025).
- Feriados estaduais: as portarias e decretos ligados na tabela de cada estado.
- Páscoa: Jean Meeus, _Astronomical Algorithms_, 2ª ed., cap. 8; conferida com o
  `python-dateutil` em todos os anos de 1950 a 9999.
