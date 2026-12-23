---
description: '@capibr/pis, capibr/pis, capibr-pis e io.github.capibr:capibr-pis: validação, formatação e geração de PIS, PASEP, NIS e NIT em TypeScript, PHP, Python e Java.'
---

# pis <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="pis" />

Validação, formatação e geração do número do PIS (Programa de Integração Social). PIS, PASEP,
NIS e NIT são o mesmo número de 11 dígitos com o mesmo dígito verificador, então um pacote só
valida os quatro. Funciona offline: confere o tamanho, as sequências reservadas
(`111.11111.11-1`) e o dígito verificador (módulo 11).

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/pis`](https://www.npmjs.com/package/@capibr/pis)                                         | Node.js 22  | [packages/js/pis](https://github.com/capibr/br/tree/main/packages/js/pis)         |
| PHP                     | [`capibr/pis`](https://packagist.org/packages/capibr/pis)                                          | PHP 8.3     | [packages/php/pis](https://github.com/capibr/br/tree/main/packages/php/pis)       |
| Python                  | [`capibr-pis`](https://pypi.org/project/capibr-pis/)                                               | Python 3.10 | [packages/python/pis](https://github.com/capibr/br/tree/main/packages/python/pis) |
| Java                    | [`io.github.capibr:capibr-pis`](https://central.sonatype.com/artifact/io.github.capibr/capibr-pis) | Java 17     | [packages/java/pis](https://github.com/capibr/br/tree/main/packages/java/pis)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador online](/ferramentas/#pis),
que rodam este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/pis
```

```sh [composer]
composer require capibr/pis
```

```sh [pip]
pip install capibr-pis
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-pis</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-pis:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                         | Python                      | Java                      | Devolve                                                                                          |
| ---------------------- | ---------------------- | --------------------------- | --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `Pis::validateValue($v)`    | `pis.validate(v)`           | `Pis.validate(v)`         | `ValidationResult`, sempre com `meta: null`                                                      |
| Validar com sim ou não | `isValid(v)`           | `Pis::isValidValue($v)`     | `pis.is_valid(v)`           | `Pis.isValid(v)`          | `boolean`                                                                                        |
| Aplicar a máscara      | `format(v)`            | `Pis::formatValue($v)`      | `pis.format(v)`             | `Pis.format(v)`           | `'000.00000.00-0'`                                                                               |
| Tirar a máscara        | `strip(v)`             | `Pis::stripValue($v)`       | `pis.strip(v)`              | `Pis.strip(v)`            | só os dígitos                                                                                    |
| Gerar um PIS válido    | `generate(formatted?)` | `Pis::generate($formatted)` | `pis.generate(formatted=f)` | `Pis.generate(formatted)` | 11 dígitos, com máscara se pedido                                                                |
| Listas e exceção       | `new Pis(v)`           | `new Pis($v)`               | `Pis(v)`                    | `new Pis(v)`              | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
ou sem máscara.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/pis';

isValid('329.95061.58-9'); // true
isValid('32995061589'); // true

validate('329.95061.58-9');
// { valid: true, reason: null, normalized: '32995061589', meta: null }

validate('329.95061.58-0');
// { valid: false, reason: 'bad_check_digit', normalized: '32995061580', meta: null }
```

```php [PHP]
use Capibr\Pis\Pis;

Pis::isValidValue('329.95061.58-9'); // true
Pis::isValidValue('32995061589');    // true

$ok = Pis::validateValue('329.95061.58-9');
$ok->valid;      // true
$ok->normalized; // '32995061589'

$bad = Pis::validateValue('329.95061.58-0');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import pis

pis.is_valid("329.95061.58-9")  # True
pis.is_valid("32995061589")     # True

ok = pis.validate("329.95061.58-9")
ok.valid       # True
ok.normalized  # '32995061589'
ok.meta        # None

bad = pis.validate("329.95061.58-0")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.pis.Pis;

Pis.isValid("329.95061.58-9"); // true
Pis.isValid("32995061589");    // true

var ok = Pis.validate("329.95061.58-9");
ok.valid();      // true
ok.normalized(); // "32995061589"
ok.meta();       // null

var bad = Pis.validate("329.95061.58-0");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

O PIS não traz `meta`: o número não diz se é PIS, PASEP, NIS ou NIT, porque todos vêm da mesma
numeração. O resultado sempre tem `meta: null`.

### Motivos de um PIS inválido

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'3299506158'`           | `wrong_length`    | Tem 10 dígitos; o PIS tem 11.                                         |
| `'329.95061.58'`         | `wrong_length`    | Idem, com máscara.                                                    |
| `'111.11111.11-1'`       | `known_invalid`   | Todos os dígitos iguais: nunca é emitido.                             |
| `'00000000000'`          | `known_invalid`   | Idem.                                                                 |
| `'329.95061.58-0'`       | `bad_check_digit` | O último dígito deveria ser 9.                                        |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`pis.json`](https://github.com/capibr/br/blob/main/spec/pis.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

`format()` aplica a máscara `000.00000.00-0`. Ele não valida: um valor que não tem 11 dígitos
volta sem máscara, só com os dígitos. `strip()` remove tudo o que não é dígito.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/pis';

format('32995061589'); // '329.95061.58-9'
format('123'); // '123' (não cabe na máscara)

strip('329.95061.58-9'); // '32995061589'
```

```php [PHP]
use Capibr\Pis\Pis;

Pis::formatValue('32995061589'); // '329.95061.58-9'
Pis::formatValue('123');         // '123' (não cabe na máscara)

Pis::stripValue('329.95061.58-9'); // '32995061589'
```

```python [Python]
from capibr import pis

pis.format("32995061589")  # '329.95061.58-9'
pis.format("123")          # '123' (não cabe na máscara)

pis.strip("329.95061.58-9")  # '32995061589'
```

```java [Java]
import io.github.capibr.pis.Pis;

Pis.format("32995061589"); // "329.95061.58-9"
Pis.format("123");         // "123" (não cabe na máscara)

Pis.strip("329.95061.58-9"); // "32995061589"
```

:::

## Gerar números para teste

`generate()` cria um PIS que sempre passa na validação, nunca uma sequência repetida. Com
`true`, vem com máscara.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/pis';

generate(); // por exemplo '33820022604'
generate(true); // por exemplo '315.66693.36-4'
```

```php [PHP]
use Capibr\Pis\Pis;

Pis::generate();     // por exemplo '33820022604'
Pis::generate(true); // por exemplo '315.66693.36-4'
```

```python [Python]
from capibr import pis

pis.generate()                # por exemplo '33820022604'
pis.generate(formatted=True)  # por exemplo '315.66693.36-4'
```

```java [Java]
import io.github.capibr.pis.Pis;

Pis.generate();     // por exemplo "33820022604"
Pis.generate(true); // por exemplo "315.66693.36-4"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o PIS de uma pessoa real.
Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara. A lista de
permissão vence tudo, até o dígito verificador.

::: code-group

```ts [TypeScript]
import { Pis } from '@capibr/pis';

new Pis('329.95061.58-9').denyList(['32995061589']).validate().reason; // 'denied'

new Pis('111.11111.11-1').allowList(['111.11111.11-1']).isValid(); // true
```

```php [PHP]
use Capibr\Pis\Pis;

(new Pis('329.95061.58-9'))->denyList(['32995061589'])->validate()->reason;
// ReasonCode::Denied

(new Pis('111.11111.11-1'))->allowList(['111.11111.11-1'])->isValid(); // true
```

```python [Python]
from capibr.pis import Pis

Pis("329.95061.58-9").deny_list(["32995061589"]).validate().reason  # ReasonCode.DENIED

Pis("111.11111.11-1").allow_list(["111.11111.11-1"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.pis.Pis;

new Pis("329.95061.58-9").denyList("32995061589").validate().reason(); // ReasonCode.DENIED

new Pis("111.11111.11-1").allowList("111.11111.11-1").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o PIS é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Pis, ValidationException } from '@capibr/pis';

try {
    new Pis('111.11111.11-1').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'pis: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Pis\Pis;

try {
    (new Pis('111.11111.11-1'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'pis: known_invalid'
}
```

```python [Python]
from capibr.pis import Pis, ValidationError

try:
    Pis("111.11111.11-1").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'pis: known_invalid'
```

```java [Java]
import io.github.capibr.pis.Pis;
import io.github.capibr.core.ValidationException;

try {
    new Pis("111.11111.11-1").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "pis: known_invalid"
}
```

:::

No TypeScript, `@capibr/pis` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.pis` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.pis` já traz.

## Como o dígito verificador é calculado

Multiplique os 10 primeiros dígitos por 3, 2, 9, 8, 7, 6, 5, 4, 3 e 2, some e tire o resto da
divisão por 11. O dígito é 11 menos o resto; quando dá 10 ou 11, vira 0.

Para `329.95061.58-9`: a soma é 266, o resto é 2 e o dígito é 11 - 2 = **9**.

O [CNS](/bibliotecas/cns) definitivo, que começa com 1 ou 2, é montado a partir de um número
de PIS: ele ocupa os 11 primeiros dígitos do cartão.
