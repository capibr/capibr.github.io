---
description: '@capibr/renavam, capibr/renavam, capibr-renavam e io.github.capibr:capibr-renavam: validação e geração do RENAVAM (Registro Nacional de Veículos Automotores) em TypeScript, PHP, Python e Java.'
---

# renavam <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="renavam" />

Validação e geração do RENAVAM (Registro Nacional de Veículos Automotores), o código de 11
dígitos do documento do veículo (CRV e CRLV). Funciona offline: confere o tamanho, as sequências
reservadas (`11111111111`) e o dígito verificador (módulo 11).

| Linguagem               | Pacote                                                                                                     | Requisito   | Código-fonte                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/renavam`](https://www.npmjs.com/package/@capibr/renavam)                                         | Node.js 22  | [packages/js/renavam](https://github.com/capibr/br/tree/main/packages/js/renavam)         |
| PHP                     | [`capibr/renavam`](https://packagist.org/packages/capibr/renavam)                                          | PHP 8.3     | [packages/php/renavam](https://github.com/capibr/br/tree/main/packages/php/renavam)       |
| Python                  | [`capibr-renavam`](https://pypi.org/project/capibr-renavam/)                                               | Python 3.10 | [packages/python/renavam](https://github.com/capibr/br/tree/main/packages/python/renavam) |
| Java                    | [`io.github.capibr:capibr-renavam`](https://central.sonatype.com/artifact/io.github.capibr/capibr-renavam) | Java 17     | [packages/java/renavam](https://github.com/capibr/br/tree/main/packages/java/renavam)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#renavam), que rodam este mesmo código.

::: info Só o número
A validação confere a forma e o dígito verificador, não se o veículo existe nem a situação dele:
isso é uma consulta ao DETRAN ou à SENATRAN.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/renavam
```

```sh [composer]
composer require capibr/renavam
```

```sh [pip]
pip install capibr-renavam
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-renavam</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-renavam:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                          | Python                | Java                  | Devolve                                                                                          |
| ---------------------- | ---------------------- | ---------------------------- | --------------------- | --------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `Renavam::validateValue($v)` | `renavam.validate(v)` | `Renavam.validate(v)` | `ValidationResult`, sempre com `meta: null`                                                      |
| Validar com sim ou não | `isValid(v)`           | `Renavam::isValidValue($v)`  | `renavam.is_valid(v)` | `Renavam.isValid(v)`  | `boolean`                                                                                        |
| Formatar               | `format(v)`            | `Renavam::formatValue($v)`   | `renavam.format(v)`   | `Renavam.format(v)`   | só os dígitos: o RENAVAM não tem máscara                                                         |
| Tirar a máscara        | `strip(v)`             | `Renavam::stripValue($v)`    | `renavam.strip(v)`    | `Renavam.strip(v)`    | só os dígitos                                                                                    |
| Gerar um RENAVAM       | `generate(formatted?)` | `Renavam::generate()`        | `renavam.generate()`  | `Renavam.generate()`  | 11 dígitos (no TypeScript o argumento existe pela assinatura comum e não muda nada)              |
| Listas e exceção       | `new Renavam(v)`       | `new Renavam($v)`            | `Renavam(v)`          | `new Renavam(v)`      | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
pontos, traço ou espaços: tudo o que não é dígito é descartado antes da conta.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/renavam';

isValid('60390908553'); // true
isValid('6039090855-3'); // true

validate('6039090855-3');
// { valid: true, reason: null, normalized: '60390908553', meta: null }

validate('60390908550');
// { valid: false, reason: 'bad_check_digit', normalized: '60390908550', meta: null }
```

```php [PHP]
use Capibr\Renavam\Renavam;

Renavam::isValidValue('60390908553');  // true
Renavam::isValidValue('6039090855-3'); // true

$ok = Renavam::validateValue('6039090855-3');
$ok->valid;      // true
$ok->normalized; // '60390908553'

$bad = Renavam::validateValue('60390908550');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import renavam

renavam.is_valid("60390908553")   # True
renavam.is_valid("6039090855-3")  # True

ok = renavam.validate("6039090855-3")
ok.valid       # True
ok.normalized  # '60390908553'
ok.meta        # None

bad = renavam.validate("60390908550")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.renavam.Renavam;

Renavam.isValid("60390908553");  // true
Renavam.isValid("6039090855-3"); // true

var ok = Renavam.validate("6039090855-3");
ok.valid();      // true
ok.normalized(); // "60390908553"
ok.meta();       // null

var bad = Renavam.validate("60390908550");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

O RENAVAM não traz `meta`: o resultado sempre tem `meta: null`.

### Motivos de um RENAVAM inválido

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'6039090855'`           | `wrong_length`    | Tem 10 dígitos; o RENAVAM tem 11.                                     |
| `'390908553'`            | `wrong_length`    | RENAVAM antigo, de 9 dígitos, sem os dois zeros na frente.            |
| `'11111111111'`          | `known_invalid`   | Todos os dígitos iguais: nunca é atribuído.                           |
| `'60390908550'`          | `bad_check_digit` | O último dígito deveria ser 3.                                        |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`renavam.json`](https://github.com/capibr/br/blob/main/spec/renavam.json) e as quatro linguagens
precisam dar exatamente essas respostas.

## O RENAVAM antigo, de 9 dígitos

Os primeiros RENAVAMs tinham 9 dígitos. Para validar um deles, complete com dois zeros à
esquerda: o cálculo é o mesmo. Sem os zeros, o motivo é `wrong_length`; o pacote não completa
sozinho, para não aceitar por engano um número com dígitos faltando.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/renavam';

validate('123456789').reason; // 'wrong_length'
isValid('00123456789'); // true
isValid('123456789'.padStart(11, '0')); // true
```

```php [PHP]
use Capibr\Renavam\Renavam;

Renavam::validateValue('123456789')->reason?->value;          // 'wrong_length'
Renavam::isValidValue('00123456789');                         // true
Renavam::isValidValue(str_pad('123456789', 11, '0', STR_PAD_LEFT)); // true
```

```python [Python]
from capibr import renavam

renavam.validate("123456789").reason     # ReasonCode.WRONG_LENGTH
renavam.is_valid("00123456789")          # True
renavam.is_valid("123456789".zfill(11))  # True
```

```java [Java]
import io.github.capibr.renavam.Renavam;

Renavam.validate("123456789").reason();       // ReasonCode.WRONG_LENGTH
Renavam.isValid("00123456789");               // true
Renavam.isValid("0".repeat(2) + "123456789"); // true
```

:::

## Formatar e tirar a máscara

O RENAVAM não tem máscara oficial: `format()` e `strip()` devolvem os mesmos 11 dígitos.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/renavam';

format('6039090855-3'); // '60390908553'
strip('RENAVAM 60390908553'); // '60390908553'
```

```php [PHP]
use Capibr\Renavam\Renavam;

Renavam::formatValue('6039090855-3');       // '60390908553'
Renavam::stripValue('RENAVAM 60390908553'); // '60390908553'
```

```python [Python]
from capibr import renavam

renavam.format("6039090855-3")        # '60390908553'
renavam.strip("RENAVAM 60390908553")  # '60390908553'
```

```java [Java]
import io.github.capibr.renavam.Renavam;

Renavam.format("6039090855-3");       // "60390908553"
Renavam.strip("RENAVAM 60390908553"); // "60390908553"
```

:::

## Gerar RENAVAMs para teste

`generate()` cria um RENAVAM de 11 dígitos que sempre passa na validação, nunca uma sequência
repetida. O argumento `formatted` é aceito para manter a mesma assinatura dos outros pacotes,
mas o resultado é igual com ou sem ele.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/renavam';

generate(); // por exemplo '82376297373'
```

```php [PHP]
use Capibr\Renavam\Renavam;

Renavam::generate(); // por exemplo '82376297373'
```

```python [Python]
from capibr import renavam

renavam.generate()  # por exemplo '82376297373'
```

```java [Java]
import io.github.capibr.renavam.Renavam;

Renavam.generate(); // por exemplo "82376297373"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o RENAVAM de um veículo
real. Use-os em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa só os dígitos:
`'6039090855-3'` e `'60390908553'` são o mesmo valor. A lista de permissão vence tudo, até o
dígito verificador.

::: code-group

```ts [TypeScript]
import { Renavam } from '@capibr/renavam';

new Renavam('60390908553').denyList(['6039090855-3']).validate().reason; // 'denied'

new Renavam('11111111111').allowList(['11111111111']).isValid(); // true
```

```php [PHP]
use Capibr\Renavam\Renavam;

(new Renavam('60390908553'))->denyList(['6039090855-3'])->validate()->reason;
// ReasonCode::Denied

(new Renavam('11111111111'))->allowList(['11111111111'])->isValid(); // true
```

```python [Python]
from capibr.renavam import Renavam

Renavam("60390908553").deny_list(["6039090855-3"]).validate().reason  # ReasonCode.DENIED

Renavam("11111111111").allow_list(["11111111111"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.renavam.Renavam;

new Renavam("60390908553").denyList("6039090855-3").validate().reason(); // ReasonCode.DENIED

new Renavam("11111111111").allowList("11111111111").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o RENAVAM é válido e lança `ValidationException`
quando não é.

::: code-group

```ts [TypeScript]
import { Renavam, ValidationException } from '@capibr/renavam';

try {
    new Renavam('11111111111').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'renavam: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Renavam\Renavam;

try {
    (new Renavam('11111111111'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'renavam: known_invalid'
}
```

```python [Python]
from capibr.renavam import Renavam, ValidationError

try:
    Renavam("11111111111").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'renavam: known_invalid'
```

```java [Java]
import io.github.capibr.renavam.Renavam;
import io.github.capibr.core.ValidationException;

try {
    new Renavam("11111111111").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "renavam: known_invalid"
}
```

:::

No TypeScript, `@capibr/renavam` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.renavam` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.renavam` já traz.

## Como o dígito verificador é calculado

O dígito sai dos 10 primeiros (a base). Lidos do décimo para o primeiro, eles são multiplicados
por 2, 3, 4, 5, 6, 7, 8, 9, 2 e 3 (da esquerda para a direita, os pesos ficam 3, 2, 9, 8, 7, 6,
5, 4, 3 e 2). Some, tire o resto da divisão por 11 e subtraia de 11; um resultado 10 ou 11 vira 0.

Para `6039090855-3`: a soma é 228, o resto é 8 e o dígito é 11 - 8 = **3**.
