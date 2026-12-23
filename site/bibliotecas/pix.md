---
description: '@capibr/pix, capibr/pix, capibr-pix e io.github.capibr:capibr-pix: validação e geração de chaves Pix (CPF, CNPJ, e-mail, telefone e chave aleatória) em TypeScript, PHP, Python e Java, com o tipo da chave.'
---

# pix <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="pix" />

Validação e geração de chaves Pix dos cinco tipos do DICT do Banco Central: CPF, CNPJ, e-mail,
telefone e chave aleatória (EVP). Funciona offline: descobre o tipo pela forma da chave, confere
o dígito verificador do CPF e do CNPJ e devolve o tipo em `meta.keyType`.

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/pix`](https://www.npmjs.com/package/@capibr/pix)                                         | Node.js 22  | [packages/js/pix](https://github.com/capibr/br/tree/main/packages/js/pix)         |
| PHP                     | [`capibr/pix`](https://packagist.org/packages/capibr/pix)                                          | PHP 8.3     | [packages/php/pix](https://github.com/capibr/br/tree/main/packages/php/pix)       |
| Python                  | [`capibr-pix`](https://pypi.org/project/capibr-pix/)                                               | Python 3.10 | [packages/python/pix](https://github.com/capibr/br/tree/main/packages/python/pix) |
| Java                    | [`io.github.capibr:capibr-pix`](https://central.sonatype.com/artifact/io.github.capibr/capibr-pix) | Java 17     | [packages/java/pix](https://github.com/capibr/br/tree/main/packages/java/pix)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador
online](/ferramentas/#validador-de-chave-pix), que roda este mesmo código.

::: info Só a forma da chave
A validação confere a forma e o dígito verificador, não se a chave está cadastrada no DICT:
isso é uma consulta online, feita pelo seu banco ou PSP. O Pix copia e cola (BR Code) fica para
uma versão futura.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/pix
```

```sh [composer]
composer require capibr/pix
```

```sh [pip]
pip install capibr-pix
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-pix</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-pix:0.1.0")
```

:::

O pacote usa o [cpf](/bibliotecas/cpf) e o [cnpj](/bibliotecas/cnpj) para conferir as chaves
desses dois tipos, e eles vêm junto como dependência.

## API em um relance

| O que                  | TypeScript               | PHP                      | Python                         | Java                       | Devolve                                                                                          |
| ---------------------- | ------------------------ | ------------------------ | ------------------------------ | -------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`            | `Pix::validateValue($v)` | `pix.validate(v)`              | `Pix.validate(v)`          | `ValidationResult`, com o tipo em `meta.keyType`                                                 |
| Validar com sim ou não | `isValid(v)`             | `Pix::isValidValue($v)`  | `pix.is_valid(v)`              | `Pix.isValid(v)`           | `boolean`                                                                                        |
| Tirar os espaços       | `strip(v)`               | `Pix::stripValue($v)`    | `pix.strip(v)`                 | `Pix.strip(v)`             | a chave sem os espaços em volta                                                                  |
| Formatar               | `format(v)`              | `Pix::formatValue($v)`   | `pix.format(v)`                | `Pix.format(v)`            | o mesmo que `strip()`: a chave Pix não tem máscara                                               |
| Gerar uma chave válida | `generate(type = 'evp')` | `Pix::generate($type)`   | `pix.generate(key_type="evp")` | `Pix.generate(PixKeyType)` | uma chave do tipo pedido                                                                         |
| Listas e exceção       | `new Pix(v)`             | `new Pix($v)`            | `Pix(v)`                       | `new Pix(v)`               | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar e descobrir o tipo

`validate()` devolve o resultado completo, com o tipo da chave em `meta.keyType`; `isValid()` só
o sim ou não.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/pix';

isValid('pix@bcb.gov.br'); // true
isValid('52998224725'); // true (CPF)
isValid('52998224724'); // false (dígito verificador errado)

validate('+5511987654321');
// {
//   valid: true,
//   reason: null,
//   normalized: '+5511987654321',
//   meta: { uf: null, type: null, brand: null, keyType: 'phone',
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('550e8400-e29b-41d4-a716-446655440000').meta?.keyType; // 'evp'
validate('84773274000103').meta?.keyType; // 'cnpj'

validate('529.982.247-25');
// { valid: false, reason: 'invalid_format', normalized: '529.982.247-25', meta: null }
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::isValidValue('pix@bcb.gov.br'); // true
Pix::isValidValue('52998224725');    // true (CPF)
Pix::isValidValue('52998224724');    // false (dígito verificador errado)

$ok = Pix::validateValue('+5511987654321');
$ok->valid;           // true
$ok->normalized;      // '+5511987654321'
$ok->meta?->keyType;  // 'phone'

Pix::validateValue('550e8400-e29b-41d4-a716-446655440000')->meta?->keyType; // 'evp'
Pix::validateValue('84773274000103')->meta?->keyType;                       // 'cnpj'

$bad = Pix::validateValue('529.982.247-25');
$bad->valid;          // false
$bad->reason?->value; // 'invalid_format'
```

```python [Python]
from capibr import pix

pix.is_valid("pix@bcb.gov.br")  # True
pix.is_valid("52998224725")     # True (CPF)
pix.is_valid("52998224724")     # False (dígito verificador errado)

ok = pix.validate("+5511987654321")
ok.valid          # True
ok.normalized     # '+5511987654321'
ok.meta.key_type  # 'phone'

pix.validate("550e8400-e29b-41d4-a716-446655440000").meta.key_type  # 'evp'
pix.validate("84773274000103").meta.key_type                        # 'cnpj'

bad = pix.validate("529.982.247-25")
bad.valid   # False
bad.reason  # ReasonCode.INVALID_FORMAT
```

```java [Java]
import io.github.capibr.pix.Pix;

Pix.isValid("pix@bcb.gov.br"); // true
Pix.isValid("52998224725");    // true (CPF)
Pix.isValid("52998224724");    // false (dígito verificador errado)

var ok = Pix.validate("+5511987654321");
ok.valid();          // true
ok.normalized();     // "+5511987654321"
ok.meta().keyType(); // "phone"

Pix.validate("550e8400-e29b-41d4-a716-446655440000").meta().keyType(); // "evp"
Pix.validate("84773274000103").meta().keyType();                       // "cnpj"

var bad = Pix.validate("529.982.247-25");
bad.valid();  // false
bad.reason(); // ReasonCode.INVALID_FORMAT
```

:::

## Tipos de chave (`meta.keyType`)

O tipo vem da forma da chave, conferida nesta ordem (a primeira que bate decide):

| `meta.keyType` | Forma aceita                                                                                       | Exemplo                                |
| -------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `phone`        | Começa com `+`: formato E.164, `+` e de 3 a 15 dígitos, o primeiro diferente de zero               | `+5511987654321`                       |
| `email`        | Tem `@`: `algo@algo.algo`, sem outro `@` nem espaço, com até 77 bytes                              | `pix@bcb.gov.br`                       |
| `evp`          | Chave aleatória: um UUID `8-4-4-4-12` em hexadecimal, maiúsculas ou minúsculas, de qualquer versão | `550e8400-e29b-41d4-a716-446655440000` |
| `cpf`          | Exatamente 11 dígitos, sem máscara, com dígito verificador válido                                  | `52998224725`                          |
| `cnpj`         | Exatamente 14 dígitos, sem máscara, com dígito verificador válido                                  | `84773274000103`                       |

Algumas decisões de formato, iguais nas quatro linguagens:

- **CPF e CNPJ entram só com dígitos**, como o DICT guarda: `'529.982.247-25'` e
  `'84.773.274/0001-03'` são `invalid_format`. Um CPF ou CNPJ com todos os dígitos iguais é
  `bad_check_digit`.
- **O CNPJ alfanumérico ainda não é chave Pix:** só 14 dígitos contam como CNPJ, então
  `'12ABC34501DE35'` é `invalid_format`.
- **O telefone segue o E.164 em geral**, sem exigir o `+55`: `'+12025550123'` é válido. Sem o
  `+` (`'5511987654321'`) ou com espaços e traço (`'+55 11 98765-4321'`), não é.
- **O limite de 77 do e-mail conta bytes UTF-8**, como o `strlen()` do PHP: `'é'` conta como 2.
- **A chave é comparada como foi digitada**, sem os espaços em volta: tiram-se do começo e do
  fim o espaço, a tabulação, a quebra de linha (`\n` e `\r`), o NUL e a tabulação vertical, os
  mesmos caracteres que o `trim()` do PHP tira. Nada é tirado do meio.

### Motivos de uma chave inválida

| Entrada                              | `reason`          | Por quê                                                               |
| ------------------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'52998224724'`                      | `bad_check_digit` | Tem a forma de CPF, mas o dígito verificador não confere.             |
| `'11111111111'`                      | `bad_check_digit` | Forma de CPF, todos os dígitos iguais.                                |
| `'84773274000104'`                   | `bad_check_digit` | Tem a forma de CNPJ, mas o dígito verificador não confere.            |
| `'529.982.247-25'`                   | `invalid_format`  | CPF com máscara não é chave.                                          |
| `'12ABC34501DE35'`                   | `invalid_format`  | CNPJ alfanumérico ainda não é chave.                                  |
| `'pix@bcb'`                          | `invalid_format`  | E-mail sem ponto depois do `@`.                                       |
| `'+55 11 98765-4321'`                | `invalid_format`  | Telefone com espaço e traço.                                          |
| `'550e8400e29b41d4a716446655440000'` | `invalid_format`  | UUID sem os hífens.                                                   |
| `''`                                 | `invalid_format`  | Vazio.                                                                |
| na `denyList`                        | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto             | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`pix.json`](https://github.com/capibr/br/blob/main/spec/pix.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Tirar os espaços

A chave Pix não tem máscara: `strip()` e `format()` devolvem a chave sem os espaços em volta,
igual ao `normalized` do resultado.

::: code-group

```ts [TypeScript]
import { format, strip, validate } from '@capibr/pix';

strip('  pix@bcb.gov.br '); // 'pix@bcb.gov.br'
format('  pix@bcb.gov.br '); // 'pix@bcb.gov.br'
validate(' 52998224725 ').normalized; // '52998224725'
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::stripValue('  pix@bcb.gov.br ');            // 'pix@bcb.gov.br'
Pix::formatValue('  pix@bcb.gov.br ');           // 'pix@bcb.gov.br'
Pix::validateValue(' 52998224725 ')->normalized; // '52998224725'
```

```python [Python]
from capibr import pix

pix.strip("  pix@bcb.gov.br ")            # 'pix@bcb.gov.br'
pix.format("  pix@bcb.gov.br ")           # 'pix@bcb.gov.br'
pix.validate(" 52998224725 ").normalized  # '52998224725'
```

```java [Java]
import io.github.capibr.pix.Pix;

Pix.strip("  pix@bcb.gov.br ");             // "pix@bcb.gov.br"
Pix.format("  pix@bcb.gov.br ");            // "pix@bcb.gov.br"
Pix.validate(" 52998224725 ").normalized(); // "52998224725"
```

:::

## Gerar chaves para teste

`generate()` cria uma chave do tipo pedido que passa na validação; sem argumento, uma chave
aleatória (EVP). Nenhuma delas está cadastrada no DICT.

| Tipo    | O que sai                                                                |
| ------- | ------------------------------------------------------------------------ |
| `cpf`   | Um CPF válido, sem máscara                                               |
| `cnpj`  | Um CNPJ numérico válido, sem máscara                                     |
| `email` | `pix` e 8 dígitos no domínio reservado `example.com`                     |
| `phone` | Celular brasileiro: `+55`, um DDD que existe e 9 dígitos começando por 9 |
| `evp`   | Um UUID versão 4 em minúsculas                                           |

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/pix';

generate(); // por exemplo 'a1f8f0a8-e397-4aa6-8433-995a4f0bf509'
generate('cpf'); // por exemplo '34781300936'
generate('cnpj'); // por exemplo '53941244243623'
generate('email'); // por exemplo 'pix21486014@example.com'
generate('phone'); // por exemplo '+5574917344901'
generate('x' as never); // lança RangeError
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::generate();        // por exemplo 'a1f8f0a8-e397-4aa6-8433-995a4f0bf509'
Pix::generate('cpf');   // por exemplo '34781300936'
Pix::generate('cnpj');  // por exemplo '53941244243623'
Pix::generate('email'); // por exemplo 'pix21486014@example.com'
Pix::generate('phone'); // por exemplo '+5574917344901'
Pix::generate('x');     // lança InvalidArgumentException
```

```python [Python]
from capibr import pix

pix.generate()         # por exemplo 'a1f8f0a8-e397-4aa6-8433-995a4f0bf509'
pix.generate("cpf")    # por exemplo '34781300936'
pix.generate("cnpj")   # por exemplo '53941244243623'
pix.generate("email")  # por exemplo 'pix21486014@example.com'
pix.generate("phone")  # por exemplo '+5574917344901'
pix.generate("x")      # ValueError
```

```java [Java]
import io.github.capibr.pix.Pix;
import io.github.capibr.pix.PixKeyType;

Pix.generate();                  // por exemplo "a1f8f0a8-e397-4aa6-8433-995a4f0bf509"
Pix.generate(PixKeyType.CPF);    // por exemplo "34781300936"
Pix.generate(PixKeyType.CNPJ);   // por exemplo "53941244243623"
Pix.generate(PixKeyType.EMAIL);  // por exemplo "pix21486014@example.com"
Pix.generate(PixKeyType.PHONE);  // por exemplo "+5574917344901"
// o tipo é um enum, então um tipo que não existe nem compila
```

:::

::: warning Só para testes
As chaves geradas são aleatórias. O CPF e o CNPJ podem coincidir com os de alguém, e o telefone
pode ser o celular de uma pessoa real. Use-as em testes e dados de exemplo, nunca para fazer um
Pix.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação é com a chave sem os espaços
em volta. A lista de permissão vence tudo e devolve `meta: null` (o valor foi aceito à força,
não provado, então não tem tipo).

::: code-group

```ts [TypeScript]
import { Pix } from '@capibr/pix';

new Pix('pix@bcb.gov.br').denyList(['pix@bcb.gov.br']).validate().reason; // 'denied'

new Pix('chave-de-teste').allowList(['chave-de-teste']).isValid(); // true
```

```php [PHP]
use Capibr\Pix\Pix;

(new Pix('pix@bcb.gov.br'))->denyList(['pix@bcb.gov.br'])->validate()->reason;
// ReasonCode::Denied

(new Pix('chave-de-teste'))->allowList(['chave-de-teste'])->isValid(); // true
```

```python [Python]
from capibr.pix import Pix

Pix("pix@bcb.gov.br").deny_list(["pix@bcb.gov.br"]).validate().reason  # ReasonCode.DENIED

Pix("chave-de-teste").allow_list(["chave-de-teste"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.pix.Pix;

new Pix("pix@bcb.gov.br").denyList("pix@bcb.gov.br").validate().reason(); // ReasonCode.DENIED

new Pix("chave-de-teste").allowList("chave-de-teste").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a chave é válida e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Pix, ValidationException } from '@capibr/pix';

try {
    new Pix('abc').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'invalid_format'
        e.message; // 'pix: invalid_format'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Pix\Pix;

try {
    (new Pix('abc'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::InvalidFormat
    $e->getMessage(); // 'pix: invalid_format'
}
```

```python [Python]
from capibr.pix import Pix, ValidationError

try:
    Pix("abc").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.INVALID_FORMAT
    str(e)    # 'pix: invalid_format'
```

```java [Java]
import io.github.capibr.pix.Pix;
import io.github.capibr.core.ValidationException;

try {
    new Pix("abc").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.INVALID_FORMAT
    e.getMessage(); // "pix: invalid_format"
}
```

:::

No TypeScript, `@capibr/pix` reexporta `ReasonCode`, `ValidationException`, o tipo `PixKeyType`
(`'cpf' | 'cnpj' | 'email' | 'phone' | 'evp'`) e os tipos `ValidationResult` e `DocumentMeta`, então
um import basta. No PHP eles ficam no namespace `Capibr\Core`. No Python, `capibr.pix` reexporta
`ReasonCode`, `ValidationError` (também como `ValidationException`), `ValidationResult` e
`DocumentMeta`. No Java eles ficam no pacote `io.github.capibr.core`, que o módulo
`io.github.capibr.pix` já traz.
