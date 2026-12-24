---
description: '@capibr/cns, capibr/cns, capibr-cns e io.github.capibr:capibr-cns: validação, formatação e geração do Cartão Nacional de Saúde (CNS), definitivo ou provisório, em TypeScript, PHP, Python e Java.'
---

# cns <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cns" />

Validação, formatação e geração do número do Cartão Nacional de Saúde (CNS), o cartão do SUS.
Funciona offline: confere o tamanho (15 dígitos), a faixa do primeiro dígito e a regra do tipo de
cartão, e devolve o tipo em `meta.type`: definitivo (começa com 1 ou 2) ou provisório (7, 8 ou 9).

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cns`](https://www.npmjs.com/package/@capibr/cns)                                         | Node.js 22  | [packages/js/cns](https://github.com/capibr/br/tree/main/packages/js/cns)         |
| PHP                     | [`capibr/cns`](https://packagist.org/packages/capibr/cns)                                          | PHP 8.3     | [packages/php/cns](https://github.com/capibr/br/tree/main/packages/php/cns)       |
| Python                  | [`capibr-cns`](https://pypi.org/project/capibr-cns/)                                               | Python 3.10 | [packages/python/cns](https://github.com/capibr/br/tree/main/packages/python/cns) |
| Java                    | [`io.github.capibr:capibr-cns`](https://central.sonatype.com/artifact/io.github.capibr/capibr-cns) | Java 17     | [packages/java/cns](https://github.com/capibr/br/tree/main/packages/java/cns)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador online](/ferramentas/#cns),
que rodam este mesmo código.

::: info Só o número
A validação segue a rotina de conferência do Ministério da Saúde para o número do cartão. Ela não
diz se o cartão está ativo no CADSUS nem a quem pertence.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cns
```

```sh [composer]
composer require capibr/cns
```

```sh [pip]
pip install capibr-cns
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cns</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cns:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                         | Python                      | Java                      | Devolve                                                                                          |
| ---------------------- | ---------------------- | --------------------------- | --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `Cns::validateValue($v)`    | `cns.validate(v)`           | `Cns.validate(v)`         | `ValidationResult`, com o tipo em `meta.type`                                                    |
| Validar com sim ou não | `isValid(v)`           | `Cns::isValidValue($v)`     | `cns.is_valid(v)`           | `Cns.isValid(v)`          | `boolean`                                                                                        |
| Aplicar a máscara      | `format(v)`            | `Cns::formatValue($v)`      | `cns.format(v)`             | `Cns.format(v)`           | `'000 0000 0000 0000'`                                                                           |
| Tirar a máscara        | `strip(v)`             | `Cns::stripValue($v)`       | `cns.strip(v)`              | `Cns.strip(v)`            | só os dígitos                                                                                    |
| Gerar um CNS válido    | `generate(formatted?)` | `Cns::generate($formatted)` | `cns.generate(formatted=f)` | `Cns.generate(formatted)` | um cartão provisório de 15 dígitos, com máscara se pedido                                        |
| Listas e exceção       | `new Cns(v)`           | `new Cns($v)`               | `Cns(v)`                    | `new Cns(v)`              | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar e descobrir o tipo

`validate()` devolve o resultado completo, com o tipo do cartão em `meta.type`; `isValid()` só o
sim ou não. A entrada pode vir com ou sem os espaços da máscara.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/cns';

isValid('700 0000 0000 0005'); // true
isValid('700000000000005'); // true

validate('100 0000 0006 0018');
// {
//   valid: true,
//   reason: null,
//   normalized: '100000000060018',
//   meta: { uf: null, type: 'definitive', brand: null, keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('700 0000 0000 0005').meta?.type; // 'provisional'

validate('700 0000 0000 0004');
// { valid: false, reason: 'bad_check_digit', normalized: '700000000000004', meta: null }
```

```php [PHP]
use Capibr\Cns\Cns;

Cns::isValidValue('700 0000 0000 0005'); // true
Cns::isValidValue('700000000000005');    // true

$ok = Cns::validateValue('100 0000 0006 0018');
$ok->normalized;  // '100000000060018'
$ok->meta?->type; // 'definitive'

Cns::validateValue('700 0000 0000 0005')->meta?->type; // 'provisional'

$bad = Cns::validateValue('700 0000 0000 0004');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import cns

cns.is_valid("700 0000 0000 0005")  # True
cns.is_valid("700000000000005")     # True

ok = cns.validate("100 0000 0006 0018")
ok.valid       # True
ok.normalized  # '100000000060018'
ok.meta.type   # 'definitive'

cns.validate("700 0000 0000 0005").meta.type  # 'provisional'

bad = cns.validate("700 0000 0000 0004")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.cns.Cns;

Cns.isValid("700 0000 0000 0005"); // true
Cns.isValid("700000000000005");    // true

var ok = Cns.validate("100 0000 0006 0018");
ok.valid();       // true
ok.normalized();  // "100000000060018"
ok.meta().type(); // "definitive"

Cns.validate("700 0000 0000 0005").meta().type(); // "provisional"

var bad = Cns.validate("700 0000 0000 0004");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

## Definitivo ou provisório (`meta.type`)

O primeiro dígito diz o tipo do cartão, e cada tipo tem a sua regra:

| 1º dígito | `meta.type`   | Regra                                                                                                                                                                          |
| :-------: | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  1 ou 2   | `definitive`  | Montado a partir de um PIS nos 11 primeiros dígitos: soma com pesos de 15 a 5, e o cartão termina em `000` e o dígito, ou em `001` e o dígito quando o primeiro cálculo dá 10. |
| 7, 8 ou 9 | `provisional` | A soma de cada um dos 15 dígitos vezes o peso (de 15 a 1) tem que ser divisível por 11.                                                                                        |
| 0 e 3 a 6 |               | Não é faixa de CNS: `invalid_format`.                                                                                                                                          |

`meta` só vem em cartões válidos. Um cartão aceito pela lista de permissão também volta com
`meta: null`.

### Motivos de um CNS inválido

| Entrada                  | `reason`          | Por quê                                                                |
| ------------------------ | ----------------- | ---------------------------------------------------------------------- |
| `'10000000006001'`       | `wrong_length`    | Tem 14 dígitos; o CNS tem 15.                                          |
| `'700 0000 0000 000'`    | `wrong_length`    | Idem, com máscara.                                                     |
| `'300 0000 0000 0000'`   | `invalid_format`  | Começa com 3: nenhum cartão começa assim.                              |
| `'000000000000000'`      | `invalid_format`  | Começa com 0.                                                          |
| `'700 0000 0000 0004'`   | `bad_check_digit` | Provisório cuja soma não é divisível por 11.                           |
| `'100000000060019'`      | `bad_check_digit` | Definitivo com o final errado: deveria ser `0018`.                     |
| `'111111111111111'`      | `bad_check_digit` | Não há sequência reservada no CNS: uma repetição cai na regra do tipo. |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                             |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java).  |

Esses casos (menos os dois últimos) estão em
[`cns.json`](https://github.com/capibr/br/blob/main/spec/cns.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

`format()` aplica a máscara `000 0000 0000 0000`, a do cartão impresso. Ele não valida: um valor
que não tem 15 dígitos volta sem máscara, só com os dígitos. `strip()` remove tudo o que não é
dígito.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/cns';

format('100000000060018'); // '100 0000 0006 0018'
format('123'); // '123' (não cabe na máscara)

strip('100 0000 0006 0018'); // '100000000060018'
```

```php [PHP]
use Capibr\Cns\Cns;

Cns::formatValue('100000000060018'); // '100 0000 0006 0018'
Cns::formatValue('123');             // '123' (não cabe na máscara)

Cns::stripValue('100 0000 0006 0018'); // '100000000060018'
```

```python [Python]
from capibr import cns

cns.format("100000000060018")  # '100 0000 0006 0018'
cns.format("123")              # '123' (não cabe na máscara)

cns.strip("100 0000 0006 0018")  # '100000000060018'
```

```java [Java]
import io.github.capibr.cns.Cns;

Cns.format("100000000060018"); // "100 0000 0006 0018"
Cns.format("123");             // "123" (não cabe na máscara)

Cns.strip("100 0000 0006 0018"); // "100000000060018"
```

:::

## Gerar cartões para teste

`generate()` cria um cartão **provisório** (começando com 7, 8 ou 9) que sempre passa na
validação. Com `true`, vem com máscara. O pacote não gera cartões definitivos, para não precisar
inventar um PIS.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/cns';

generate(); // por exemplo '946378405036744'
generate(true); // por exemplo '824 3524 0264 3108'
```

```php [PHP]
use Capibr\Cns\Cns;

Cns::generate();     // por exemplo '946378405036744'
Cns::generate(true); // por exemplo '824 3524 0264 3108'
```

```python [Python]
from capibr import cns

cns.generate()                # por exemplo '946378405036744'
cns.generate(formatted=True)  # por exemplo '824 3524 0264 3108'
```

```java [Java]
import io.github.capibr.cns.Cns;

Cns.generate();     // por exemplo "946378405036744"
Cns.generate(true); // por exemplo "824 3524 0264 3108"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o cartão de uma pessoa
real. Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara:
`'700 0000 0000 0005'` e `'700000000000005'` são o mesmo valor. A lista de permissão vence tudo
e devolve `meta: null`.

::: code-group

```ts [TypeScript]
import { Cns } from '@capibr/cns';

new Cns('700 0000 0000 0005').denyList(['700000000000005']).validate().reason; // 'denied'

new Cns('300 0000 0000 0000').allowList(['300000000000000']).isValid(); // true
```

```php [PHP]
use Capibr\Cns\Cns;

(new Cns('700 0000 0000 0005'))->denyList(['700000000000005'])->validate()->reason;
// ReasonCode::Denied

(new Cns('300 0000 0000 0000'))->allowList(['300000000000000'])->isValid(); // true
```

```python [Python]
from capibr.cns import Cns

Cns("700 0000 0000 0005").deny_list(["700000000000005"]).validate().reason  # ReasonCode.DENIED

Cns("300 0000 0000 0000").allow_list(["300000000000000"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.cns.Cns;

new Cns("700 0000 0000 0005").denyList("700000000000005").validate().reason(); // ReasonCode.DENIED

new Cns("300 0000 0000 0000").allowList("300000000000000").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o cartão é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Cns, ValidationException } from '@capibr/cns';

try {
    new Cns('700 0000 0000 0004').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'bad_check_digit'
        e.message; // 'cns: bad_check_digit'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Cns\Cns;

try {
    (new Cns('700 0000 0000 0004'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::BadCheckDigit
    $e->getMessage(); // 'cns: bad_check_digit'
}
```

```python [Python]
from capibr.cns import Cns, ValidationError

try:
    Cns("700 0000 0000 0004").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.BAD_CHECK_DIGIT
    str(e)    # 'cns: bad_check_digit'
```

```java [Java]
import io.github.capibr.cns.Cns;
import io.github.capibr.core.ValidationException;

try {
    new Cns("700 0000 0000 0004").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.BAD_CHECK_DIGIT
    e.getMessage(); // "cns: bad_check_digit"
}
```

:::

No TypeScript, `@capibr/cns` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.cns` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.cns` já traz.

## Como a regra é calculada

**Provisório (7, 8 ou 9).** Multiplique cada um dos 15 dígitos pelo peso, de 15 (o primeiro) a 1
(o último), e some. O cartão é válido quando a soma é divisível por 11. Para
`700 0000 0000 0005`: 7 × 15 + 5 × 1 = 110, que é 11 × 10.

**Definitivo (1 ou 2).** Os 11 primeiros dígitos são um número de [PIS](/bibliotecas/pis).

1. Multiplique esses 11 dígitos por 15, 14, ..., 5, some e calcule o dígito: 11 menos o resto da
   divisão por 11.
2. Se o dígito dá 11, ele vira 0 e o cartão é o PIS seguido de `0000`.
3. Se dá 10, some 2 à soma, calcule de novo e o cartão é o PIS, `001` e o novo dígito.
4. Senão, o cartão é o PIS, `000` e o dígito.

Para `100 0000 0006 0018`: a soma do PIS `10000000006` é 45, resto 1, dígito 10; somando 2 dá 47,
resto 3, dígito 11 - 3 = **8**, então o final é `001` e `8`.
