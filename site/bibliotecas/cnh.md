---
description: '@capibr/cnh, capibr/cnh, capibr-cnh e io.github.capibr:capibr-cnh: validação e geração do número de registro da CNH (Carteira Nacional de Habilitação) em TypeScript, PHP, Python e Java.'
---

# cnh <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cnh" />

Validação e geração do número de registro da CNH (Carteira Nacional de Habilitação), o número de
11 dígitos impresso no campo "Nº Registro" da carteira. Funciona offline: confere o tamanho, as
sequências reservadas (`11111111111`) e os dois dígitos verificadores (módulo 11), com o ajuste
do segundo dígito quando o primeiro estoura.

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cnh`](https://www.npmjs.com/package/@capibr/cnh)                                         | Node.js 22  | [packages/js/cnh](https://github.com/capibr/br/tree/main/packages/js/cnh)         |
| PHP                     | [`capibr/cnh`](https://packagist.org/packages/capibr/cnh)                                          | PHP 8.3     | [packages/php/cnh](https://github.com/capibr/br/tree/main/packages/php/cnh)       |
| Python                  | [`capibr-cnh`](https://pypi.org/project/capibr-cnh/)                                               | Python 3.10 | [packages/python/cnh](https://github.com/capibr/br/tree/main/packages/python/cnh) |
| Java                    | [`io.github.capibr:capibr-cnh`](https://central.sonatype.com/artifact/io.github.capibr/capibr-cnh) | Java 17     | [packages/java/cnh](https://github.com/capibr/br/tree/main/packages/java/cnh)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador online](/ferramentas/#cnh),
que rodam este mesmo código.

::: info Só o número
A validação confere a forma e os dígitos verificadores do número de registro, não se a CNH
existe, está válida ou pertence a quem a apresentou: isso é uma consulta ao DETRAN ou à
SENATRAN.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cnh
```

```sh [composer]
composer require capibr/cnh
```

```sh [pip]
pip install capibr-cnh
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cnh</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cnh:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript    | PHP                      | Python            | Java              | Devolve                                                                                          |
| ---------------------- | ------------- | ------------------------ | ----------------- | ----------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)` | `Cnh::validateValue($v)` | `cnh.validate(v)` | `Cnh.validate(v)` | `ValidationResult`, sempre com `meta: null`                                                      |
| Validar com sim ou não | `isValid(v)`  | `Cnh::isValidValue($v)`  | `cnh.is_valid(v)` | `Cnh.isValid(v)`  | `boolean`                                                                                        |
| Formatar               | `format(v)`   | `Cnh::formatValue($v)`   | `cnh.format(v)`   | `Cnh.format(v)`   | só os dígitos: a CNH não tem máscara                                                             |
| Tirar a máscara        | `strip(v)`    | `Cnh::stripValue($v)`    | `cnh.strip(v)`    | `Cnh.strip(v)`    | só os dígitos                                                                                    |
| Gerar um número válido | `generate()`  | `Cnh::generate()`        | `cnh.generate()`  | `Cnh.generate()`  | 11 dígitos                                                                                       |
| Listas e exceção       | `new Cnh(v)`  | `new Cnh($v)`            | `Cnh(v)`          | `new Cnh(v)`      | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
pontos, traço, barra ou espaços: tudo o que não é dígito é descartado antes da conta.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/cnh';

isValid('22522791508'); // true
isValid('225.227.915-08'); // true

validate('225.227.915-08');
// { valid: true, reason: null, normalized: '22522791508', meta: null }

validate('22522791509');
// { valid: false, reason: 'bad_check_digit', normalized: '22522791509', meta: null }
```

```php [PHP]
use Capibr\Cnh\Cnh;

Cnh::isValidValue('22522791508');    // true
Cnh::isValidValue('225.227.915-08'); // true

$ok = Cnh::validateValue('225.227.915-08');
$ok->valid;      // true
$ok->normalized; // '22522791508'
$ok->meta;       // null

$bad = Cnh::validateValue('22522791509');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import cnh

cnh.is_valid("22522791508")     # True
cnh.is_valid("225.227.915-08")  # True

ok = cnh.validate("225.227.915-08")
ok.valid       # True
ok.normalized  # '22522791508'
ok.meta        # None

bad = cnh.validate("22522791509")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT (igual a 'bad_check_digit')
```

```java [Java]
import io.github.capibr.cnh.Cnh;

Cnh.isValid("22522791508");    // true
Cnh.isValid("225.227.915-08"); // true

var ok = Cnh.validate("225.227.915-08");
ok.valid();      // true
ok.normalized(); // "22522791508"
ok.meta();       // null

var bad = Cnh.validate("22522791509");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT (code() é "bad_check_digit")
```

:::

A CNH não traz `meta`: o número não diz o estado de emissão nem a categoria. O resultado sempre
tem `meta: null`.

### Motivos de uma CNH inválida

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'2252279150'`           | `wrong_length`    | Tem 10 dígitos; a CNH tem 11.                                         |
| `'CNH'`                  | `wrong_length`    | Sem nenhum dígito.                                                    |
| `'11111111111'`          | `known_invalid`   | Todos os dígitos iguais: nunca é emitida.                             |
| `'999.999.999-99'`       | `known_invalid`   | Idem, com separadores.                                                |
| `'22522791509'`          | `bad_check_digit` | O último dígito deveria ser 8.                                        |
| `'22522791518'`          | `bad_check_digit` | O primeiro dígito verificador deveria ser 0.                          |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`cnh.json`](https://github.com/capibr/br/blob/main/spec/cnh.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

A CNH não tem máscara oficial: `format()` e `strip()` devolvem os mesmos 11 dígitos. `format()`
existe para que todo pacote Capibr tenha as mesmas funções.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/cnh';

format('225.227.915-08'); // '22522791508'
strip('CNH 225227915/08'); // '22522791508'
```

```php [PHP]
use Capibr\Cnh\Cnh;

Cnh::formatValue('225.227.915-08');  // '22522791508'
Cnh::stripValue('CNH 225227915/08'); // '22522791508'
```

```python [Python]
from capibr import cnh

cnh.format("225.227.915-08")   # '22522791508'
cnh.strip("CNH 225227915/08")  # '22522791508'
```

```java [Java]
import io.github.capibr.cnh.Cnh;

Cnh.format("225.227.915-08");  // "22522791508"
Cnh.strip("CNH 225227915/08"); // "22522791508"
```

:::

## Gerar números para teste

`generate()` cria um número que sempre passa na validação, nunca uma sequência repetida. Como a
CNH não tem máscara, ele não recebe argumentos.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/cnh';

generate(); // por exemplo '51465063455'
```

```php [PHP]
use Capibr\Cnh\Cnh;

Cnh::generate(); // por exemplo '51465063455'
```

```python [Python]
from capibr import cnh

cnh.generate()  # por exemplo '51465063455'
```

```java [Java]
import io.github.capibr.cnh.Cnh;

Cnh.generate(); // por exemplo "51465063455"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com a CNH de uma pessoa real.
Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa só os dígitos:
`'225.227.915-08'` e `'22522791508'` são o mesmo valor. A lista de permissão vence tudo, até o
dígito verificador.

::: code-group

```ts [TypeScript]
import { Cnh } from '@capibr/cnh';

new Cnh('22522791508').denyList(['225.227.915-08']).validate().reason; // 'denied'

new Cnh('11111111111').allowList(['11111111111']).isValid(); // true
```

```php [PHP]
use Capibr\Cnh\Cnh;

(new Cnh('22522791508'))->denyList(['225.227.915-08'])->validate()->reason;
// ReasonCode::Denied

(new Cnh('11111111111'))->allowList(['11111111111'])->isValid(); // true
```

```python [Python]
from capibr.cnh import Cnh

Cnh("22522791508").deny_list(["225.227.915-08"]).validate().reason  # ReasonCode.DENIED

Cnh("11111111111").allow_list(["11111111111"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.cnh.Cnh;

new Cnh("22522791508").denyList("225.227.915-08").validate().reason(); // ReasonCode.DENIED

new Cnh("11111111111").allowList("11111111111").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o número é válido e lança `ValidationException`
quando não é.

::: code-group

```ts [TypeScript]
import { Cnh, ValidationException } from '@capibr/cnh';

try {
    new Cnh('11111111111').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'cnh: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Cnh\Cnh;

try {
    (new Cnh('11111111111'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'cnh: known_invalid'
}
```

```python [Python]
from capibr.cnh import Cnh, ValidationError

try:
    Cnh("11111111111").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'cnh: known_invalid'
```

```java [Java]
import io.github.capibr.cnh.Cnh;
import io.github.capibr.core.ValidationException;

try {
    new Cnh("11111111111").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "cnh: known_invalid"
}
```

:::

No TypeScript, `@capibr/cnh` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.cnh` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.cnh` já traz.

## Como os dígitos verificadores são calculados

Os dois dígitos saem dos 9 primeiros (a base), cada um com uma ordem de pesos:

1. **Primeiro dígito:** multiplique os 9 dígitos por 9, 8, 7, ..., 1, some e tire o resto da
   divisão por 11. Resto 10 vira 0, e o primeiro dígito fica marcado como "estourado".
2. **Segundo dígito:** multiplique os mesmos 9 dígitos por 1, 2, 3, ..., 9, some e tire o resto
   por 11. Se o primeiro estourou, subtraia 2 (somando 9 quando o resultado fica negativo). Um
   resultado 10 vira 0.

Para `225227915-08`: a primeira soma é 153, resto 10, então o primeiro dígito é **0** e estourou;
a segunda soma é 197, resto 10, menos 2 dá **8**.
