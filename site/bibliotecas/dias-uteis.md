---
description: '@capibr/dias-uteis e capibr/dias-uteis: confere, soma e conta dias úteis no Brasil, com os feriados nacionais, os do estado e, se você quiser, os pontos facultativos federais, em TypeScript e PHP.'
---

# dias-uteis <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="dias-uteis" />

Dias úteis no Brasil: confere se um dia é útil, soma e subtrai dias úteis e conta os dias úteis
entre duas datas, com os feriados nacionais, os do estado e, se você quiser, os pontos
facultativos federais. Os feriados vêm do [`feriados`](/bibliotecas/feriados), com as mesmas
regras, fontes e limites.

| Linguagem               | Pacote                                                                   | Requisito  | Código-fonte                                                                              |
| ----------------------- | ------------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/dias-uteis`](https://www.npmjs.com/package/@capibr/dias-uteis) | Node.js 22 | [packages/js/dias-uteis](https://github.com/capibr/br/tree/main/packages/js/dias-uteis)   |
| PHP                     | [`capibr/dias-uteis`](https://packagist.org/packages/capibr/dias-uteis)  | PHP 8.3    | [packages/php/dias-uteis](https://github.com/capibr/br/tree/main/packages/php/dias-uteis) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use a [calculadora online](/ferramentas/#dias-uteis), que roda este mesmo código.

::: warning Não é prazo processual nem bancário
Este pacote não decide prazos processuais nem bancários: cada tribunal e o Banco Central têm
calendários próprios, com recessos e feriados que não estão aqui. Feriados municipais também não
entram.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/dias-uteis
```

```sh [composer]
composer require capibr/dias-uteis
```

:::

O pacote depende só do `feriados`, que vem junto na instalação.

## API em um relance

| O que              | TypeScript                                 | PHP                                                            | Devolve                                                          |
| ------------------ | ------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------- |
| É dia útil?        | `isBusinessDay(date, options)`             | `DiasUteis::isBusinessDay($date, $uf, $optional)`              | `boolean`                                                        |
| Somar dias úteis   | `addBusinessDays(date, amount, options)`   | `DiasUteis::addBusinessDays($date, $amount, $uf, $optional)`   | a data `amount` dias úteis depois de `date` (antes, se negativo) |
| Contar dias úteis  | `businessDaysBetween(start, end, options)` | `DiasUteis::businessDaysBetween($start, $end, $uf, $optional)` | os dias úteis de `start` até `end` (negativo se `end` vem antes) |
| O próximo dia útil | `nextBusinessDay(date, options)`           | `DiasUteis::nextBusinessDay($date, $uf, $optional)`            | o primeiro dia útil depois de `date`                             |

`date`, `start` e `end` são textos `yyyy-mm-dd` ou `Date` (no PHP, `DateTimeInterface`), lidos
pelo dia do calendário. As datas devolvidas são textos `yyyy-mm-dd`. As opções são `uf` (a sigla
do estado; maiúsculas e espaços em volta não importam) e `optional` (`true` fecha também os
pontos facultativos; o padrão é `false`). No TypeScript elas vêm num objeto; no PHP são
argumentos, e dá para passar só uma pelo nome: `DiasUteis::isBusinessDay($d, optional: true)`.

## É dia útil?

Dia útil é de segunda a sexta-feira, fora dos feriados nacionais e, com `uf`, dos feriados do
estado. Com `optional`, os pontos facultativos federais (segunda e terça de Carnaval e Corpus
Christi) também deixam de ser dias úteis.

::: code-group

```ts [TypeScript]
import { isBusinessDay } from '@capibr/dias-uteis';

isBusinessDay('2026-12-25'); // false (Natal)
isBusinessDay('2026-02-16'); // true (Carnaval é ponto facultativo)
isBusinessDay('2026-02-16', { optional: true }); // false
isBusinessDay('2026-07-09', { uf: 'SP' }); // false
```

```php [PHP]
use Capibr\DiasUteis\DiasUteis;

DiasUteis::isBusinessDay('2026-12-25');                 // false
DiasUteis::isBusinessDay('2026-02-16', optional: true); // false
DiasUteis::isBusinessDay('2026-07-09', 'SP');           // false
```

:::

## Somar e subtrair

Somar `n` dias úteis anda dia a dia a partir de `date`, sem contar `date`, e para no `n`-ésimo dia
útil; com `n` negativo, anda para trás. `n = 0` devolve `date` como veio, mesmo num sábado.

::: code-group

```ts [TypeScript]
import { addBusinessDays, nextBusinessDay } from '@capibr/dias-uteis';

addBusinessDays('2026-12-24', 1); // '2026-12-28' (Natal e fim de semana no meio)
addBusinessDays('2026-12-31', 1); // '2027-01-04' (1º de janeiro é feriado)
addBusinessDays('2026-01-02', 10); // '2026-01-16'
addBusinessDays('2026-02-19', -1, { optional: true }); // '2026-02-18'
addBusinessDays('2026-01-03', 0); // '2026-01-03' (um sábado, como veio)
nextBusinessDay('2026-04-02'); // '2026-04-06' (Sexta-feira Santa no meio)
```

```php [PHP]
use Capibr\DiasUteis\DiasUteis;

DiasUteis::addBusinessDays('2026-12-31', 1);                   // '2027-01-04'
DiasUteis::addBusinessDays('2026-02-19', -1, optional: true);  // '2026-02-18'
DiasUteis::nextBusinessDay('2026-04-02');                      // '2026-04-06'
```

:::

## Contar

Contar de `start` até `end` anda de `start` em direção a `end` e conta os dias úteis em que pisa,
sem contar `start` e contando `end`; para trás, o resultado é negativo. Assim
`businessDaysBetween(d, addBusinessDays(d, n))` é sempre `n`.

::: code-group

```ts [TypeScript]
import { addBusinessDays, businessDaysBetween } from '@capibr/dias-uteis';

businessDaysBetween('2026-01-01', '2026-12-31'); // 252
businessDaysBetween('2026-01-01', '2026-12-31', { uf: 'SP' }); // 251
businessDaysBetween('2026-12-31', '2026-01-01'); // -251
businessDaysBetween('2026-01-02', addBusinessDays('2026-01-02', 10)); // 10
```

```php [PHP]
use Capibr\DiasUteis\DiasUteis;

DiasUteis::businessDaysBetween('2026-01-01', '2026-12-31');       // 252
DiasUteis::businessDaysBetween('2026-01-01', '2026-12-31', 'SP'); // 251
```

:::

A ida conta 252 e a volta conta -251 porque a contagem nunca inclui o ponto de partida: na ida,
o 1º de janeiro (feriado) fica de fora e o 31 de dezembro entra; na volta, o 31 de dezembro fica
de fora e o 1º de janeiro, que não é dia útil, não soma nada.

## Datas e erros

As datas são datas de calendário (sem hora e sem fuso): as contas são feitas em UTC, então o fuso
da máquina nunca muda o dia. A virada do ano e os anos bissextos seguem o calendário gregoriano.

Data inválida, ano fora de 1950 a 9999 (inclusive ao somar) e UF desconhecida lançam `RangeError`
no TypeScript e `InvalidArgumentException` no PHP; `amount` que não é inteiro lança `TypeError`.

::: code-group

```ts [TypeScript]
import { addBusinessDays, isBusinessDay } from '@capibr/dias-uteis';

isBusinessDay('2026/01/02'); // RangeError: a data é yyyy-mm-dd
isBusinessDay('2026-01-02', { uf: 'ZZ' }); // RangeError: UF desconhecida
addBusinessDays('2026-01-02', 1.5); // TypeError: The amount of business days must be an integer.
addBusinessDays('9999-12-30', 2); // RangeError: passa do ano 9999
```

```php [PHP]
use Capibr\DiasUteis\DiasUteis;

DiasUteis::addBusinessDays('2026-01-02', 1, 'ZZ'); // InvalidArgumentException
```

:::

Os casos de [`dias-uteis.json`](https://github.com/capibr/br/blob/main/spec/dias-uteis.json)
conferem cada função com o calendário federal de 2026, a virada do ano, os anos bissextos, os
estados e os erros, e as duas linguagens precisam dar exatamente essas respostas.

## Fontes

- Os feriados e as fontes de cada um estão no [`feriados`](/bibliotecas/feriados#fontes).
- [Calendário federal de 2026](https://agenciagov.ebc.com.br/noticias/202512/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026)
  (Portaria MGI nº 11.460/2025), usado nos casos de teste de 2026.
