---
description: Instale um pacote Capibr com npm, composer, pip, Maven ou Gradle e valide, formate e gere seu primeiro CPF.
---

# Começar

O Capibr é uma família de bibliotecas pequenas, uma por assunto: `cpf`, `cnpj`, `pix`, `cep` e
assim por diante. Você instala só o que usa. Todas seguem o mesmo desenho, então depois da
primeira as outras ficam óbvias.

::: warning Pré-lançamento
Os pacotes de documentos e utilidades, do [`cpf`](/bibliotecas/cpf) ao
[`fake-data`](/bibliotecas/fake-data), e a base `core` estão prontos no
[repositório br](https://github.com/capibr/br) em TypeScript, PHP, Python e Java, assim como a
[linha de comando](/bibliotecas/cli) e o [plugin do Faker](/bibliotecas/faker), com 100% de
cobertura e teste de mutação. A primeira versão ainda não foi publicada no npm, no Packagist, no
PyPI nem no Maven Central: os comandos abaixo passam a funcionar quando ela sair. Precisa validar
documentos hoje? Use a [`@safeaccess/identum`](https://capibr.github.io/safeaccess-identum/), que
já está publicada e vai migrar para o Capibr.
:::

## Requisitos

| Linguagem               | Versão mínima | Gerenciador     | Formato do pacote                                                  |
| ----------------------- | ------------- | --------------- | ------------------------------------------------------------------ |
| JavaScript / TypeScript | Node.js 22    | npm             | Só ESM, com tipos incluídos                                        |
| PHP                     | PHP 8.3       | Composer        | PSR-4, namespace `Capibr\<Nome>`                                   |
| Python                  | Python 3.10   | pip             | Pacote `capibr.<nome>`, com tipos (`py.typed`)                     |
| Java                    | Java 17       | Maven ou Gradle | `io.github.capibr:capibr-<nome>`, módulo `io.github.capibr.<nome>` |

Nos navegadores, o pacote JavaScript funciona em qualquer bundler moderno (Vite, webpack,
esbuild): ele não usa nenhuma API do Node.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cpf
```

```sh [pnpm]
pnpm add @capibr/cpf
```

```sh [yarn]
yarn add @capibr/cpf
```

```sh [composer]
composer require capibr/cpf
```

```sh [pip]
pip install capibr-cpf
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cpf</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cpf:0.1.0")
```

:::

A base comum (`core`) vem junto como dependência. Instale-a sozinha só se for escrever um
validador novo.

## Primeiro exemplo

::: code-group

```ts [TypeScript]
import { format, generate, isValid, strip, validate } from '@capibr/cpf';

isValid('529.982.247-25'); // true
format('52998224725'); // '529.982.247-25'
strip('529.982.247-25'); // '52998224725'
generate(); // um CPF válido, sem máscara

validate('529.982.247-24');
// { valid: false, reason: 'bad_check_digit', normalized: '52998224724', meta: null }
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::isValidValue('529.982.247-25'); // true
Cpf::formatValue('52998224725');     // '529.982.247-25'
Cpf::stripValue('529.982.247-25');   // '52998224725'
Cpf::generate();                     // um CPF válido, sem máscara

$result = Cpf::validateValue('529.982.247-24');
$result->valid;          // false
$result->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import cpf

cpf.is_valid("529.982.247-25")  # True
cpf.format("52998224725")       # '529.982.247-25'
cpf.strip("529.982.247-25")     # '52998224725'
cpf.generate()                  # um CPF válido, sem máscara

result = cpf.validate("529.982.247-24")
result.valid   # False
result.reason  # ReasonCode.BAD_CHECK_DIGIT (igual a 'bad_check_digit')
```

```java [Java]
import io.github.capibr.cpf.Cpf;

Cpf.isValid("529.982.247-25"); // true
Cpf.format("52998224725");     // "529.982.247-25"
Cpf.strip("529.982.247-25");   // "52998224725"
Cpf.generate();                // um CPF válido, sem máscara

var result = Cpf.validate("529.982.247-24");
result.valid();                // false
result.reason();               // ReasonCode.BAD_CHECK_DIGIT (code() é "bad_check_digit")
```

:::

## O resultado de uma validação

`validate()` devolve sempre o mesmo formato, em qualquer pacote e em qualquer linguagem:

| Campo        | Tipo                     | O que é                                                               |
| ------------ | ------------------------ | --------------------------------------------------------------------- |
| `valid`      | `boolean`                | Se o valor passou.                                                    |
| `reason`     | código ou `null`         | Por que não passou, num código estável como `bad_check_digit`.        |
| `normalized` | `string`                 | O valor sem máscara (só dígitos no CPF), válido ou não.               |
| `meta`       | `DocumentMeta` ou `null` | O que dá para saber pelo próprio número, como a região fiscal do CPF. |

Os códigos de motivo não são traduzidos: use-os como chave para as suas mensagens. A lista completa,
e a ordem em que são verificados, está na [página do core](/bibliotecas/core#codigos-de-motivo).

## Os mesmos nomes em todas as linguagens

No TypeScript cada pacote exporta funções soltas e uma classe; no PHP a classe tem atalhos
estáticos com o sufixo `Value` (porque o PHP não deixa um método estático e um de instância
terem o mesmo nome); no Python o módulo tem funções soltas e uma classe, com os nomes em
`snake_case`; no Java a classe tem métodos estáticos com os nomes do TypeScript, ao lado dos de
instância.

| TypeScript          | PHP                         | Python                      | Java                |
| ------------------- | --------------------------- | --------------------------- | ------------------- |
| `validate(v)`       | `Cpf::validateValue($v)`    | `cpf.validate(v)`           | `Cpf.validate(v)`   |
| `isValid(v)`        | `Cpf::isValidValue($v)`     | `cpf.is_valid(v)`           | `Cpf.isValid(v)`    |
| `format(v)`         | `Cpf::formatValue($v)`      | `cpf.format(v)`             | `Cpf.format(v)`     |
| `strip(v)`          | `Cpf::stripValue($v)`       | `cpf.strip(v)`              | `Cpf.strip(v)`      |
| `generate(f)`       | `Cpf::generate($formatted)` | `cpf.generate(formatted=f)` | `Cpf.generate(f)`   |
| `new Cpf(v)`        | `new Cpf($v)`               | `Cpf(v)`                    | `new Cpf(v)`        |
| `.validateOrFail()` | `->validateOrFail()`        | `.validate_or_fail()`       | `.validateOrFail()` |

## Próximos passos

- Veja tudo o que o pacote de CPF faz em [cpf](/bibliotecas/cpf).
- Confira o que já existe e o que vem por aí no [catálogo](/bibliotecas/).
- Teste no navegador, sem instalar nada, nas [ferramentas online](/ferramentas/).
- No terminal, use a [linha de comando `capibr`](/bibliotecas/cli).
