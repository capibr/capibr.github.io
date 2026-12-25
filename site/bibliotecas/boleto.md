---
description: '@capibr/boleto, capibr/boleto, capibr-boleto e io.github.capibr:capibr-boleto: validação, conversão, leitura e geração de boletos bancários e de arrecadação (linha digitável e código de barras) em TypeScript, PHP, Python e Java, com banco, vencimento e valor.'
---

# boleto <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="boleto" />

Validação, conversão, leitura e geração de boletos: o **boleto bancário** (cobrança, código de
barras de 44 dígitos e linha digitável de 47) e o **boleto de arrecadação** (contas de consumo,
tributos e convênios, código de barras de 44 dígitos começando com 8 e linha digitável de 48).
Funciona offline: confere o tamanho, o dígito verificador de cada campo e o dígito verificador
geral, converte a linha digitável em código de barras e vice-versa e informa banco, vencimento,
valor e segmento.

| Linguagem               | Pacote                                                                                                   | Requisito   | Código-fonte                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/boleto`](https://www.npmjs.com/package/@capibr/boleto)                                         | Node.js 22  | [packages/js/boleto](https://github.com/capibr/br/tree/main/packages/js/boleto)         |
| PHP                     | [`capibr/boleto`](https://packagist.org/packages/capibr/boleto)                                          | PHP 8.3     | [packages/php/boleto](https://github.com/capibr/br/tree/main/packages/php/boleto)       |
| Python                  | [`capibr-boleto`](https://pypi.org/project/capibr-boleto/)                                               | Python 3.10 | [packages/python/boleto](https://github.com/capibr/br/tree/main/packages/python/boleto) |
| Java                    | [`io.github.capibr:capibr-boleto`](https://central.sonatype.com/artifact/io.github.capibr/capibr-boleto) | Java 17     | [packages/java/boleto](https://github.com/capibr/br/tree/main/packages/java/boleto)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador online](/ferramentas/#boleto),
que rodam este mesmo código.

::: info Validar não é consultar
A validação prova que os números do boleto fecham, não que a cobrança existe, está em aberto ou
já foi paga. Isso só o banco ou o convênio dizem. O pacote também não traz o nome do banco: o
código (`bankCode`) é o da lista COMPE, e o nome de cada código está no pacote
[`banks`](/bibliotecas/banks).
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/boleto
```

```sh [composer]
composer require capibr/boleto
```

```sh [pip]
pip install capibr-boleto
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-boleto</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-boleto:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                  | PHP                                   | Python                              | Java                                     | Devolve                                                                                          |
| ---------------------- | --------------------------- | ------------------------------------- | ----------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`               | `Boleto::validateValue($v)`           | `boleto.validate(v)`                | `Boleto.validate(v)`                     | `ValidationResult`, com `meta.type` igual a `bank` ou `collection`                               |
| Validar com sim ou não | `isValid(v)`                | `Boleto::isValidValue($v)`            | `boleto.is_valid(v)`                | `Boleto.isValid(v)`                      | `boolean`                                                                                        |
| Ler os dados           | `parse(v)`                  | `Boleto::parseValue($v)`              | `boleto.parse(v)`                   | `Boleto.parse(v)`                        | banco, vencimento, valor, segmento e o resto; `null` quando o boleto não é válido                |
| Linha para código      | `toBarcode(v)`              | `Boleto::toBarcodeValue($v)`          | `boleto.to_barcode(v)`              | `Boleto.toBarcode(v)`                    | o código de barras de 44 dígitos, ou `null`                                                      |
| Código para linha      | `toDigitableLine(v)`        | `Boleto::toDigitableLineValue($v)`    | `boleto.to_digitable_line(v)`       | `Boleto.toDigitableLine(v)`              | a linha digitável só com os dígitos, ou `null`                                                   |
| Formatar               | `format(v)`                 | `Boleto::formatValue($v)`             | `boleto.format(v)`                  | `Boleto.format(v)`                       | a máscara da linha digitável (47 ou 48 dígitos); o resto volta só com os dígitos                 |
| Tirar a máscara        | `strip(v)`                  | `Boleto::stripValue($v)`              | `boleto.strip(v)`                   | `Boleto.strip(v)`                        | só os dígitos                                                                                    |
| Gerar um boleto        | `generate(type, formatted)` | `Boleto::generate($type, $formatted)` | `boleto.generate(type, formatted=)` | `Boleto.generate(BoletoType, formatted)` | uma linha digitável válida, bancária por padrão                                                  |
| Listas e exceção       | `new Boleto(v)`             | `new Boleto($v)`                      | `Boleto(v)`                         | `new Boleto(v)`                          | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` aceita a linha digitável ou o código de barras, com ou sem a máscara, e devolve o
tipo em `meta.type`; `isValid()` só o sim ou não. Tudo o que não é dígito sai antes da conta,
então dá para colar a linha do jeito que ela vem no PDF.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/boleto';

isValid('03399.02827 03356.661243 57800.201014 8 20460000027371'); // true (linha digitável)
isValid('03398204600000273719028203356661245780020101'); // true (código de barras)
isValid('83690000000-8 42500010987-5 65432109876-0 54321098765-6'); // true (arrecadação)
isValid('03399.02828 03356.661243 57800.201014 8 20460000027371'); // false

validate('03399.02827 03356.661243 57800.201014 8 20460000027371');
// {
//   valid: true,
//   reason: null,
//   normalized: '03399028270335666124357800201014820460000027371',
//   meta: { uf: null, type: 'bank', brand: null, keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('03399.02828 03356.661243 57800.201014 8 20460000027371');
// { valid: false, reason: 'bad_check_digit', normalized: '0339902828...', meta: null }
```

```php [PHP]
use Capibr\Boleto\Boleto;

Boleto::isValidValue('03399.02827 03356.661243 57800.201014 8 20460000027371'); // true
Boleto::isValidValue('03398204600000273719028203356661245780020101');           // true
Boleto::isValidValue('83690000000-8 42500010987-5 65432109876-0 54321098765-6'); // true

$ok = Boleto::validateValue('03399.02827 03356.661243 57800.201014 8 20460000027371');
$ok->normalized;  // '03399028270335666124357800201014820460000027371'
$ok->meta?->type; // 'bank'

$bad = Boleto::validateValue('03399.02828 03356.661243 57800.201014 8 20460000027371');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import boleto

boleto.is_valid("03399.02827 03356.661243 57800.201014 8 20460000027371")   # True (linha digitável)
boleto.is_valid("03398204600000273719028203356661245780020101")  # True (código de barras)
boleto.is_valid("83690000000-8 42500010987-5 65432109876-0 54321098765-6")  # True (arrecadação)
boleto.is_valid("03399.02828 03356.661243 57800.201014 8 20460000027371")   # False

ok = boleto.validate("03399.02827 03356.661243 57800.201014 8 20460000027371")
ok.valid       # True
ok.normalized  # '03399028270335666124357800201014820460000027371'
ok.meta.type   # 'bank'

bad = boleto.validate("03399.02828 03356.661243 57800.201014 8 20460000027371")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.boleto.Boleto;

Boleto.isValid("03399.02827 03356.661243 57800.201014 8 20460000027371");  // true (linha digitável)
Boleto.isValid("03398204600000273719028203356661245780020101"); // true (código de barras)
Boleto.isValid("83690000000-8 42500010987-5 65432109876-0 54321098765-6"); // true (arrecadação)
Boleto.isValid("03399.02828 03356.661243 57800.201014 8 20460000027371");  // false

var ok = Boleto.validate("03399.02827 03356.661243 57800.201014 8 20460000027371");
ok.valid();       // true
ok.normalized();  // "03399028270335666124357800201014820460000027371"
ok.meta().type(); // "bank"

var bad = Boleto.validate("03399.02828 03356.661243 57800.201014 8 20460000027371");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

### Motivos de um boleto inválido

Na ordem em que são conferidos (as listas vêm antes do cálculo):

| Entrada                                              | `reason`          | Por quê                                                                        |
| ---------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------ |
| `null`, número ou objeto                             | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java).          |
| na `denyList`                                        | `denied`          | Bloqueado por quem chamou.                                                     |
| `'0339902827033566612435780020101482046000002737'`   | `wrong_length`    | Sobram 46 dígitos; o boleto tem 44, 47 ou 48.                                  |
| `'766200001232456700010006000000000000000000000000'` | `invalid_format`  | Linha de 48 dígitos que não começa com 8.                                      |
| `'80620000123456700010000000000000000000000000'`     | `invalid_format`  | Arrecadação com segmento `0`, que não existe.                                  |
| `'23719204600000273719028203356661245780020101'`     | `invalid_format`  | Bancário com moeda (posição 4) `1`: só `9` (real) e `0` (outra moeda) existem. |
| `'03399028280335666124357800201014820460000027371'`  | `bad_check_digit` | O dígito verificador do primeiro campo não confere.                            |
| `'03399204600000273719028203356661245780020101'`     | `bad_check_digit` | O dígito verificador geral do código de barras não confere.                    |

Esses casos (menos os dois últimos) estão em
[`boleto.json`](https://github.com/capibr/br/blob/main/spec/boleto.json) e as quatro linguagens
precisam dar exatamente essas respostas.

## Ler os dados com `parse()`

`parse()` devolve os campos do boleto já separados, ou `null` quando ele não é válido. Os campos
que não existem no tipo vêm `null`.

::: code-group

```ts [TypeScript]
import { parse } from '@capibr/boleto';

parse('03399.02827 03356.661243 57800.201014 8 20460000027371');
// {
//   type: 'bank',
//   barcode: '03398204600000273719028203356661245780020101',
//   digitableLine: '03399028270335666124357800201014820460000027371',
//   bankCode: '033', currencyCode: '9',
//   dueFactor: 2046, dueDate: '2028-01-04', amountInCents: 27371,
//   segment: null, segmentName: null, valueIdentifier: null,
//   freeField: '9028203356661245780020101'
// }

parse('83690000000-8 42500010987-5 65432109876-0 54321098765-6');
// {
//   type: 'collection',
//   barcode: '83690000000425000109876543210987654321098765',
//   digitableLine: '836900000008425000109875654321098760543210987656',
//   bankCode: null, currencyCode: null, dueFactor: null, dueDate: null,
//   amountInCents: 4250, segment: 3, segmentName: 'Energia Elétrica e Gás',
//   valueIdentifier: 6, freeField: null
// }

parse('123'); // null
```

```php [PHP]
use Capibr\Boleto\Boleto;

$info = Boleto::parseValue('03399.02827 03356.661243 57800.201014 8 20460000027371');
$info->bankCode;      // '033'
$info->dueDate;       // '2028-01-04'
$info->amountInCents; // 27371
$info->toArray();     // os mesmos campos do TypeScript, num array

$bill = Boleto::parseValue('83690000000-8 42500010987-5 65432109876-0 54321098765-6');
$bill->segmentName;   // 'Energia Elétrica e Gás'
$bill->amountInCents; // 4250

Boleto::parseValue('123'); // null
```

```python [Python]
from capibr import boleto

info = boleto.parse("03399.02827 03356.661243 57800.201014 8 20460000027371")
info.type             # 'bank'
info.barcode          # '03398204600000273719028203356661245780020101'
info.bank_code        # '033'
info.due_factor       # 2046
info.due_date         # datetime.date(2028, 1, 4)
info.amount_in_cents  # 27371
info.free_field       # '9028203356661245780020101'

bill = boleto.parse("83690000000-8 42500010987-5 65432109876-0 54321098765-6")
bill.type             # 'collection'
bill.amount_in_cents  # 4250
bill.segment          # 3
bill.segment_name     # 'Energia Elétrica e Gás'
bill.due_date         # None

boleto.parse("123")  # None
```

```java [Java]
import io.github.capibr.boleto.Boleto;
import io.github.capibr.boleto.BoletoInfo;

BoletoInfo info = Boleto.parse("03399.02827 03356.661243 57800.201014 8 20460000027371").orElseThrow();
info.type();          // BoletoType.BANK
info.barcode();       // "03398204600000273719028203356661245780020101"
info.bankCode();      // "033"
info.dueFactor();     // 2046
info.dueDate();       // 2028-01-04 (LocalDate)
info.amountInCents(); // 27371
info.freeField();     // "9028203356661245780020101"

BoletoInfo bill = Boleto.parse("83690000000-8 42500010987-5 65432109876-0 54321098765-6").orElseThrow();
bill.type();          // BoletoType.COLLECTION
bill.amountInCents(); // 4250
bill.segment();       // 3
bill.segmentName();   // "Energia Elétrica e Gás"
bill.dueDate();       // null

Boleto.parse("123"); // Optional.empty
```

:::

| Campo             | Bancário                                                     | Arrecadação                                                  |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| `type`            | `'bank'`                                                     | `'collection'`                                               |
| `barcode`         | o código de barras de 44 dígitos                             | o código de barras de 44 dígitos                             |
| `digitableLine`   | a linha de 47 dígitos                                        | a linha de 48 dígitos                                        |
| `bankCode`        | o código do banco (posições 1 a 3)                           | `null`                                                       |
| `currencyCode`    | o código da moeda (posição 4: `9` é real, `0` é outra moeda) | `null`                                                       |
| `dueFactor`       | o fator de vencimento (posições 6 a 9)                       | `null`                                                       |
| `dueDate`         | o vencimento `AAAA-MM-DD`, ou `null`                         | `null`                                                       |
| `amountInCents`   | o valor em centavos (posições 10 a 19)                       | o valor em centavos (identificação `6` ou `8`), senão `null` |
| `segment`         | `null`                                                       | o segmento (posição 2)                                       |
| `segmentName`     | `null`                                                       | o nome do segmento                                           |
| `valueIdentifier` | `null`                                                       | a identificação do valor (posição 3)                         |
| `freeField`       | o campo livre do banco (posições 20 a 44)                    | `null`                                                       |

### O fator de vencimento

O fator conta os dias desde 07/10/1997 e chegou a 9999 em 21/02/2025. A partir de 22/02/2025 ele
voltou a 1000 e segue somando um por dia. `parse()` lê o fator nesse ciclo novo: `1000` é
22/02/2025 e `9999` é 13/10/2049. Um fator abaixo de 1000 (`0000` é um boleto sem vencimento) dá
`dueDate: null`. Um boleto antigo, vencido antes de 22/02/2025, tem o mesmo fator de uma data do
ciclo novo; o fator vem em `dueFactor` para quem precisar fazer outra bill.

::: code-group

```ts [TypeScript]
import { parse } from '@capibr/boleto';

parse('23790.03102 40031.772003 28009.527905 7 10010000000000')?.dueDate; // '2025-02-23'
parse('10490.00001 00000.000000 00000.000018 4 00000000000000')?.dueDate; // null (fator 0000)
```

```php [PHP]
use Capibr\Boleto\Boleto;

Boleto::parseValue('23790.03102 40031.772003 28009.527905 7 10010000000000')?->dueDate; // '2025-02-23'
Boleto::parseValue('10490.00001 00000.000000 00000.000018 4 00000000000000')?->dueDate; // null
```

```python [Python]
from capibr import boleto

boleto.parse("23790.03102 40031.772003 28009.527905 7 10010000000000").due_date  # datetime.date(2025, 2, 23)
boleto.parse("10490.00001 00000.000000 00000.000018 4 00000000000000").due_date  # None (fator 0000)
```

```java [Java]
import io.github.capibr.boleto.Boleto;

Boleto.parse("23790.03102 40031.772003 28009.527905 7 10010000000000").orElseThrow().dueDate();
// 2025-02-23
Boleto.parse("10490.00001 00000.000000 00000.000018 4 00000000000000").orElseThrow().dueDate();
// null (fator 0000)
```

:::

## Bancário e arrecadação

O **bancário** tem um código de barras de 44 dígitos: banco (3), moeda (1), dígito verificador
geral (1), fator de vencimento (4), valor em centavos (10) e campo livre do banco (25). A linha
digitável tem 47 dígitos em cinco campos: os três primeiros levam o banco, a moeda e o campo
livre, cada um com o seu dígito verificador (módulo 10); o quarto é o dígito verificador geral
(módulo 11, pesos de 2 a 9, e `1` quando o resultado é 0, 10 ou 11); o quinto é o fator de
vencimento e o valor.

O de **arrecadação** tem um código de barras de 44 dígitos que começa com `8`. Depois vêm o
segmento, a identificação do valor, o dígito verificador geral, o valor (11) e os dados da empresa
ou do órgão. A linha digitável tem 48 dígitos em quatro blocos de 11, cada um seguido do seu
dígito verificador. A identificação do valor escolhe o módulo de todos os dígitos verificadores:

| Valor | O que é                                                | Módulo |
| ----- | ------------------------------------------------------ | ------ |
| `6`   | valor a cobrar em reais                                | 10     |
| `7`   | quantidade de moeda ou valor a reajustar por um índice | 10     |
| `8`   | valor a cobrar em reais                                | 11     |
| `9`   | quantidade de moeda ou valor a reajustar por um índice | 11     |

Os segmentos são os da FEBRABAN: `1` Prefeituras, `2` Saneamento, `3` Energia Elétrica e Gás, `4`
Telecomunicações, `5` Órgãos Governamentais, `6` Carnes e Assemelhados ou demais, `7` Multas de
trânsito e `9` Uso exclusivo do banco. Os segmentos `0` e `8` não existem e são rejeitados.
`amountInCents` só vem preenchido quando a identificação do valor é `6` ou `8`.

Um valor que começa com `8` é sempre lido como arrecadação: é assim que a FEBRABAN separa os dois
tipos. Por isso uma linha digitável de 47 dígitos começando com `8` é rejeitada.

## Converter, formatar e tirar a máscara

`toBarcode()` e `toDigitableLine()` convertem um formato no outro, e `format()` põe a máscara da
linha digitável: `00000.00000 00000.000000 00000.000000 0 00000000000000` no bancário e
`00000000000-0 00000000000-0 00000000000-0 00000000000-0` na arrecadação. O código de barras não
tem máscara.

::: code-group

```ts [TypeScript]
import { format, strip, toBarcode, toDigitableLine } from '@capibr/boleto';

toBarcode('03399.02827 03356.661243 57800.201014 8 20460000027371');
// '03398204600000273719028203356661245780020101'
toDigitableLine('03398204600000273719028203356661245780020101');
// '03399028270335666124357800201014820460000027371'
toBarcode('123'); // null

format('03399028270335666124357800201014820460000027371');
// '03399.02827 03356.661243 57800.201014 8 20460000027371'
format('836900000008425000109875654321098760543210987656');
// '83690000000-8 42500010987-5 65432109876-0 54321098765-6'
format('03398204600000273719028203356661245780020101');
// '03398204600000273719028203356661245780020101' (o código de barras não tem máscara)

strip('03399.02827 03356.661243 57800.201014 8 20460000027371');
// '03399028270335666124357800201014820460000027371'
```

```php [PHP]
use Capibr\Boleto\Boleto;

Boleto::toBarcodeValue('03399.02827 03356.661243 57800.201014 8 20460000027371');
// '03398204600000273719028203356661245780020101'
Boleto::toDigitableLineValue('03398204600000273719028203356661245780020101');
// '03399028270335666124357800201014820460000027371'
Boleto::toBarcodeValue('123'); // null

Boleto::formatValue('03399028270335666124357800201014820460000027371');
// '03399.02827 03356.661243 57800.201014 8 20460000027371'
Boleto::stripValue('03399.02827 03356.661243 57800.201014 8 20460000027371');
// '03399028270335666124357800201014820460000027371'
```

```python [Python]
from capibr import boleto

boleto.to_barcode("03399.02827 03356.661243 57800.201014 8 20460000027371")
# '03398204600000273719028203356661245780020101'
boleto.to_digitable_line("03398204600000273719028203356661245780020101")
# '03399028270335666124357800201014820460000027371'
boleto.to_barcode("123")  # None

boleto.format("03399028270335666124357800201014820460000027371")
# '03399.02827 03356.661243 57800.201014 8 20460000027371'
boleto.format("836900000008425000109875654321098760543210987656")
# '83690000000-8 42500010987-5 65432109876-0 54321098765-6'

boleto.strip("03399.02827 03356.661243 57800.201014 8 20460000027371")
# '03399028270335666124357800201014820460000027371'
```

```java [Java]
import io.github.capibr.boleto.Boleto;

Boleto.toBarcode("03399.02827 03356.661243 57800.201014 8 20460000027371");
// Optional[03398204600000273719028203356661245780020101]
Boleto.toDigitableLine("03398204600000273719028203356661245780020101");
// Optional[03399028270335666124357800201014820460000027371]
Boleto.toBarcode("123"); // Optional.empty

Boleto.format("03399028270335666124357800201014820460000027371");
// "03399.02827 03356.661243 57800.201014 8 20460000027371"
Boleto.format("836900000008425000109875654321098760543210987656");
// "83690000000-8 42500010987-5 65432109876-0 54321098765-6"

Boleto.strip("03399.02827 03356.661243 57800.201014 8 20460000027371");
// "03399028270335666124357800201014820460000027371"
```

:::

`parse()`, `toBarcode()` e `toDigitableLine()` leem o número em si e não consultam as listas de
permissão e de bloqueio.

## Gerar boletos para teste

`generate()` cria uma linha digitável válida, bancária por padrão; com `'collection'`, um boleto
de arrecadação. `formatted` põe a máscara.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/boleto';

generate(); // por exemplo '73395719732471633111182471507069975843924086192'
generate('bank', true); // por exemplo '33793.49388 42247.582952 97240.173001 1 81134609390305'
generate('collection', true); // por exemplo '81639981115-6 69760729293-8 69305564055-3 11516929832-6'
```

```php [PHP]
use Capibr\Boleto\Boleto;

Boleto::generate();                    // por exemplo '73395719732471633111182471507069975843924086192'
Boleto::generate('bank', true);    // por exemplo '33793.49388 42247.582952 97240.173001 1 81134609390305'
Boleto::generate('collection', true); // por exemplo '86758699002-2 73746562661-9 75885936341-1 94153006155-0'
```

```python [Python]
from capibr import boleto

boleto.generate()  # por exemplo '73395719732471633111182471507069975843924086192'
boleto.generate("bank", formatted=True)
# por exemplo '33793.49388 42247.582952 97240.173001 1 81134609390305'
boleto.generate("collection", formatted=True)
# por exemplo '81639981115-6 69760729293-8 69305564055-3 11516929832-6'
```

```java [Java]
import io.github.capibr.boleto.Boleto;
import io.github.capibr.boleto.BoletoType;

Boleto.generate(); // por exemplo "73395719732471633111182471507069975843924086192"
Boleto.generate(BoletoType.BANK, true);
// por exemplo "33793.49388 42247.582952 97240.173001 1 81134609390305"
Boleto.generate(BoletoType.COLLECTION, true);
// por exemplo "81639981115-6 69760729293-8 69305564055-3 11516929832-6"
```

:::

::: warning Só para testes
Os boletos gerados passam na validação, mas os números são aleatórios (sem fonte criptográfica) e
não correspondem a cobrança nenhuma. Use-os em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. As listas comparam só os dígitos. A lista de
permissão vence tudo, inclusive os dígitos verificadores, e um valor aceito por ela não traz
`meta`.

::: code-group

```ts [TypeScript]
import { Boleto } from '@capibr/boleto';

const line = '03399.02827 03356.661243 57800.201014 8 20460000027371';
new Boleto(line).denyList([line]).validate().reason; // 'denied'

new Boleto('123').allowList(['123']).isValid(); // true
```

```php [PHP]
use Capibr\Boleto\Boleto;

$line = '03399.02827 03356.661243 57800.201014 8 20460000027371';
(new Boleto($line))->denyList([$line])->validate()->reason; // ReasonCode::Denied

(new Boleto('123'))->allowList(['123'])->isValid(); // true
```

```python [Python]
from capibr.boleto import Boleto

line = "03399.02827 03356.661243 57800.201014 8 20460000027371"
Boleto(line).deny_list([line]).validate().reason  # ReasonCode.DENIED

Boleto("123").allow_list(["123"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.boleto.Boleto;

String line = "03399.02827 03356.661243 57800.201014 8 20460000027371";
new Boleto(line).denyList(line).validate().reason(); // ReasonCode.DENIED

new Boleto("123").allowList("123").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o boleto é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Boleto, ValidationException } from '@capibr/boleto';

try {
    new Boleto('123').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'wrong_length'
        e.message; // 'boleto: wrong_length'
    }
}
```

```php [PHP]
use Capibr\Boleto\Boleto;
use Capibr\Core\Exceptions\ValidationException;

try {
    (new Boleto('123'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::WrongLength
    $e->getMessage(); // 'boleto: wrong_length'
}
```

```python [Python]
from capibr.boleto import Boleto, ValidationError

try:
    Boleto("123").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.WRONG_LENGTH
    str(e)    # 'boleto: wrong_length'
```

```java [Java]
import io.github.capibr.boleto.Boleto;
import io.github.capibr.core.ValidationException;

try {
    new Boleto("123").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.WRONG_LENGTH
    e.getMessage(); // "boleto: wrong_length"
}
```

:::

No TypeScript, `@capibr/boleto` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.boleto` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.boleto` já traz.

## Fontes

- Banco Central do Brasil,
  [Carta-Circular nº 2.926, de 24/07/2000](https://www.bcb.gov.br/pre/normativos/c_circ/2000/pdf/c_circ_2926_v1_O.pdf):
  as 44 posições do código de barras do bloqueto, os cinco campos da linha digitável e o dígito
  verificador geral.
- FEBRABAN,
  [Layout Padrão de Arrecadação/Recebimento com Utilização do Código de Barras, versão 8](https://cmsarquivos.febraban.org.br/Arquivos/documentos/PDF/Layout%20-%20C%C3%B3digo%20de%20Barras%20-%20Vers%C3%A3o%208%20-%2011_05_2026.pdf):
  estrutura da arrecadação, segmentos, identificação do valor e os módulos 10 e 11.
- Banco Santander,
  [Cash Management, Código de Barras, Cobrança, versão 36](https://cms.santander.com.br/sites/WPS/documentos/arq-cobranca-barras-port-jul22/25-05-06_134319_codigo-de+barras-santander-abril-2025-v36-ptbr.pdf):
  o fator de vencimento desde 07/10/1997, o reinício em 1000 a partir de 22/02/2025 e o exemplo
  usado nesta página.
- Banco Bradesco,
  [Manual de Procedimentos Operacionais, Cobrança, nº 4008.524.0121, versão 17](https://assets.bradesco/content/dam/portal-bradesco/assets/pessoajuridica/pdf/4008-524-0121-layout-cobranca-versao-portugues.pdf):
  a máscara da linha digitável e o fator 9999 em 21/02/2025.
