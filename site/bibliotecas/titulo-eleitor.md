---
description: '@capibr/titulo-eleitor, capibr/titulo-eleitor, capibr-titulo-eleitor e io.github.capibr:capibr-titulo-eleitor: validação e geração do título de eleitor (número de inscrição eleitoral) em TypeScript, PHP, Python e Java, com o código do estado de 01 a 28.'
---

# titulo-eleitor <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="titulo-eleitor" />

Validação e geração do título de eleitor, o número de inscrição eleitoral de 12 dígitos. Funciona
offline: confere o tamanho, as sequências reservadas (`1111 1111 1111`), os dois dígitos
verificadores (módulo 11) e o código do estado onde o título foi emitido, de 01 a 28, como manda
o art. 36 da Resolução TSE nº 23.659/2021.

| Linguagem               | Pacote                                                                                                                   | Requisito   | Código-fonte                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/titulo-eleitor`](https://www.npmjs.com/package/@capibr/titulo-eleitor)                                         | Node.js 22  | [packages/js/titulo-eleitor](https://github.com/capibr/br/tree/main/packages/js/titulo-eleitor)         |
| PHP                     | [`capibr/titulo-eleitor`](https://packagist.org/packages/capibr/titulo-eleitor)                                          | PHP 8.3     | [packages/php/titulo-eleitor](https://github.com/capibr/br/tree/main/packages/php/titulo-eleitor)       |
| Python                  | [`capibr-titulo-eleitor`](https://pypi.org/project/capibr-titulo-eleitor/)                                               | Python 3.10 | [packages/python/titulo-eleitor](https://github.com/capibr/br/tree/main/packages/python/titulo-eleitor) |
| Java                    | [`io.github.capibr:capibr-titulo-eleitor`](https://central.sonatype.com/artifact/io.github.capibr/capibr-titulo-eleitor) | Java 17     | [packages/java/titulo-eleitor](https://github.com/capibr/br/tree/main/packages/java/titulo-eleitor)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#titulo-eleitor), que rodam este mesmo código.

::: info Só o número
A validação confere a forma, os dígitos verificadores e o código do estado. Ela não diz se a
inscrição está regular nem onde a pessoa vota: isso é uma consulta à Justiça Eleitoral.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/titulo-eleitor
```

```sh [composer]
composer require capibr/titulo-eleitor
```

```sh [pip]
pip install capibr-titulo-eleitor
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-titulo-eleitor</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-titulo-eleitor:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                                | Python                       | Java                        | Devolve                                                                                          |
| ---------------------- | ---------------------- | ---------------------------------- | ---------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `TituloEleitor::validateValue($v)` | `titulo_eleitor.validate(v)` | `TituloEleitor.validate(v)` | `ValidationResult`, sempre com `meta: null`                                                      |
| Validar com sim ou não | `isValid(v)`           | `TituloEleitor::isValidValue($v)`  | `titulo_eleitor.is_valid(v)` | `TituloEleitor.isValid(v)`  | `boolean`                                                                                        |
| Formatar               | `format(v)`            | `TituloEleitor::formatValue($v)`   | `titulo_eleitor.format(v)`   | `TituloEleitor.format(v)`   | só os dígitos: o título não tem máscara oficial                                                  |
| Tirar a máscara        | `strip(v)`             | `TituloEleitor::stripValue($v)`    | `titulo_eleitor.strip(v)`    | `TituloEleitor.strip(v)`    | só os dígitos                                                                                    |
| Gerar um título válido | `generate(formatted?)` | `TituloEleitor::generate()`        | `titulo_eleitor.generate()`  | `TituloEleitor.generate()`  | 12 dígitos (no TypeScript o argumento existe pela assinatura comum e não muda nada)              |
| Listas e exceção       | `new TituloEleitor(v)` | `new TituloEleitor($v)`            | `TituloEleitor(v)`           | `new TituloEleitor(v)`      | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
espaços, pontos ou traço: tudo o que não é dígito é descartado antes da conta.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/titulo-eleitor';

isValid('1234 5678 1295'); // true
isValid('123456781295'); // true

validate('1234 5678 1295');
// { valid: true, reason: null, normalized: '123456781295', meta: null }

validate('1234 5678 1294');
// { valid: false, reason: 'bad_check_digit', normalized: '123456781294', meta: null }

validate('123456780094').reason; // 'unknown_uf' (código 00)
```

```php [PHP]
use Capibr\TituloEleitor\TituloEleitor;

TituloEleitor::isValidValue('1234 5678 1295'); // true
TituloEleitor::isValidValue('123456781295');   // true

$ok = TituloEleitor::validateValue('1234 5678 1295');
$ok->valid;      // true
$ok->normalized; // '123456781295'

$bad = TituloEleitor::validateValue('1234 5678 1294');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'

TituloEleitor::validateValue('123456780094')->reason?->value; // 'unknown_uf' (código 00)
```

```python [Python]
from capibr import titulo_eleitor

titulo_eleitor.is_valid("1234 5678 1295")  # True
titulo_eleitor.is_valid("123456781295")    # True

ok = titulo_eleitor.validate("1234 5678 1295")
ok.valid       # True
ok.normalized  # '123456781295'
ok.meta        # None

bad = titulo_eleitor.validate("1234 5678 1294")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT

titulo_eleitor.validate("123456780094").reason  # ReasonCode.UNKNOWN_UF (código 00)
```

```java [Java]
import io.github.capibr.tituloeleitor.TituloEleitor;

TituloEleitor.isValid("1234 5678 1295"); // true
TituloEleitor.isValid("123456781295");   // true

var ok = TituloEleitor.validate("1234 5678 1295");
ok.valid();      // true
ok.normalized(); // "123456781295"
ok.meta();       // null

var bad = TituloEleitor.validate("1234 5678 1294");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT

TituloEleitor.validate("123456780094").reason(); // ReasonCode.UNKNOWN_UF (código 00)
```

:::

O título não traz `meta`: o resultado sempre tem `meta: null`. O código do estado está no próprio
número, nos dígitos 9 e 10, e a tabela abaixo diz qual é.

## Os 12 dígitos

| Dígitos | O que são                                                      | Em `1234 5678 1295` |
| ------- | -------------------------------------------------------------- | ------------------- |
| 1 a 8   | Número sequencial da inscrição                                 | `12345678`          |
| 9 e 10  | Código do estado onde o título foi emitido, de 01 a 28         | `12` (Paraíba)      |
| 11      | Primeiro dígito verificador, sobre o sequencial                | `9`                 |
| 12      | Segundo dígito verificador, sobre o estado e o primeiro dígito | `5`                 |

### Os códigos de estado (01 a 28)

Os códigos vão de 01, São Paulo, a 28, títulos emitidos no exterior, conforme a Resolução TSE
nº 23.659/2021 (art. 36, parágrafo único, alínea b). Qualquer código fora dessa faixa, como `00`,
`29` ou `99`, dá `unknown_uf`.

| Código | UF  | Código | UF  | Código | UF  | Código |      UF       |
| :----: | :-: | :----: | :-: | :----: | :-: | :----: | :-----------: |
|   01   | SP  |   08   | PE  |   15   | PI  |   22   |      AM       |
|   02   | MG  |   09   | SC  |   16   | RN  |   23   |      RO       |
|   03   | RJ  |   10   | GO  |   17   | AL  |   24   |      AC       |
|   04   | RS  |   11   | MA  |   18   | MT  |   25   |      AP       |
|   05   | BA  |   12   | PB  |   19   | MS  |   26   |      RR       |
|   06   | PR  |   13   | PA  |   20   | DF  |   27   |      TO       |
|   07   | CE  |   14   | ES  |   21   | SE  |   28   | ZZ (exterior) |

O pacote confere só a faixa: ele não devolve a UF, porque o código é o do estado de emissão e não
diz onde a pessoa vota hoje.

### Motivos de um título inválido

Os motivos são conferidos nesta ordem: tamanho, sequência repetida, dígitos verificadores e, por
último, o código do estado.

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'1234 5678 12'`         | `wrong_length`    | Tem 10 dígitos; o título tem 12.                                      |
| `'1111 1111 1111'`       | `known_invalid`   | Todos os dígitos iguais: nunca é emitido.                             |
| `'1234 5678 1294'`       | `bad_check_digit` | O último dígito deveria ser 5.                                        |
| `'123456780094'`         | `unknown_uf`      | Os dígitos verificadores conferem, mas o código 00 não existe.        |
| `'123456782992'`         | `unknown_uf`      | Código 29, depois do último (28).                                     |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`titulo-eleitor.json`](https://github.com/capibr/br/blob/main/spec/titulo-eleitor.json) e as quatro
linguagens precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

O título não tem máscara oficial: `format()` e `strip()` devolvem os mesmos 12 dígitos. `format()`
existe para que todo pacote Capibr tenha as mesmas funções.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/titulo-eleitor';

format('1234 5678 1295'); // '123456781295'
strip('1234 5678 1295'); // '123456781295'
```

```php [PHP]
use Capibr\TituloEleitor\TituloEleitor;

TituloEleitor::formatValue('1234 5678 1295'); // '123456781295'
TituloEleitor::stripValue('1234 5678 1295');  // '123456781295'
```

```python [Python]
from capibr import titulo_eleitor

titulo_eleitor.format("1234 5678 1295")  # '123456781295'
titulo_eleitor.strip("1234 5678 1295")   # '123456781295'
```

```java [Java]
import io.github.capibr.tituloeleitor.TituloEleitor;

TituloEleitor.format("1234 5678 1295"); // "123456781295"
TituloEleitor.strip("1234 5678 1295");  // "123456781295"
```

:::

## Gerar títulos para teste

`generate()` cria um título com um sequencial aleatório e um código de estado de 01 a 28, que
sempre passa na validação. O argumento `formatted` é aceito para manter a mesma assinatura dos
outros pacotes, mas o resultado é igual com ou sem ele.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/titulo-eleitor';

generate(); // por exemplo '385623100302'
```

```php [PHP]
use Capibr\TituloEleitor\TituloEleitor;

TituloEleitor::generate(); // por exemplo '385623100302'
```

```python [Python]
from capibr import titulo_eleitor

titulo_eleitor.generate()  # por exemplo '385623100302'
```

```java [Java]
import io.github.capibr.tituloeleitor.TituloEleitor;

TituloEleitor.generate(); // por exemplo "385623100302"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o título de uma pessoa
real. Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa só os dígitos:
`'1234 5678 1295'` e `'123456781295'` são o mesmo valor. A lista de permissão vence tudo, até os
dígitos verificadores.

::: code-group

```ts [TypeScript]
import { TituloEleitor } from '@capibr/titulo-eleitor';

new TituloEleitor('1234 5678 1295').denyList(['123456781295']).validate().reason; // 'denied'

new TituloEleitor('1111 1111 1111').allowList(['111111111111']).isValid(); // true
```

```php [PHP]
use Capibr\TituloEleitor\TituloEleitor;

(new TituloEleitor('1234 5678 1295'))->denyList(['123456781295'])->validate()->reason;
// ReasonCode::Denied

(new TituloEleitor('1111 1111 1111'))->allowList(['111111111111'])->isValid(); // true
```

```python [Python]
from capibr.titulo_eleitor import TituloEleitor

TituloEleitor("1234 5678 1295").deny_list(["123456781295"]).validate().reason  # ReasonCode.DENIED

TituloEleitor("1111 1111 1111").allow_list(["111111111111"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.tituloeleitor.TituloEleitor;

new TituloEleitor("1234 5678 1295").denyList("123456781295").validate().reason(); // ReasonCode.DENIED

new TituloEleitor("1111 1111 1111").allowList("111111111111").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o título é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { TituloEleitor, ValidationException } from '@capibr/titulo-eleitor';

try {
    new TituloEleitor('123456780094').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'unknown_uf'
        e.message; // 'titulo-eleitor: unknown_uf'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\TituloEleitor\TituloEleitor;

try {
    (new TituloEleitor('123456780094'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::UnknownUf
    $e->getMessage(); // 'titulo-eleitor: unknown_uf'
}
```

```python [Python]
from capibr.titulo_eleitor import TituloEleitor, ValidationError

try:
    TituloEleitor("123456780094").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.UNKNOWN_UF
    str(e)    # 'titulo-eleitor: unknown_uf'
```

```java [Java]
import io.github.capibr.tituloeleitor.TituloEleitor;
import io.github.capibr.core.ValidationException;

try {
    new TituloEleitor("123456780094").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.UNKNOWN_UF
    e.getMessage(); // "titulo-eleitor: unknown_uf"
}
```

:::

No TypeScript, `@capibr/titulo-eleitor` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.titulo_eleitor` reexporta `ReasonCode`, `ValidationError` (também
como `ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.tituloeleitor` já traz.

## Como os dígitos verificadores são calculados

1. **Primeiro dígito:** multiplique os 8 dígitos do sequencial por 2, 3, 4, ..., 9, some e tire o
   resto da divisão por 11. Resto 10 vira 0.
2. **Segundo dígito:** multiplique os dois dígitos do código do estado por 7 e 8 e o primeiro
   dígito verificador por 9, some e tire o resto por 11. Resto 10 vira 0.

Para `1234 5678 1295`: a soma do sequencial é 240, resto 9, primeiro dígito **9**; a segunda
soma é 1 × 7 + 2 × 8 + 9 × 9 = 104, resto 5, segundo dígito **5**.
