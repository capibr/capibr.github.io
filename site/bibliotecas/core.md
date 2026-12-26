---
description: '@capibr/core, capibr/core, capibr-core e io.github.capibr:capibr-core: a base comum dos pacotes Capibr em TypeScript, PHP, Python e Java, com códigos de motivo, formato do resultado, classe base e aleatórios.'
---

# core <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="core" />

A base comum de todos os pacotes Capibr. Ela define os **códigos de motivo**, o **formato do
resultado** de uma validação, a **classe base** que cada documento estende e os geradores de
números aleatórios usados para criar dados de teste.

Você só precisa instalar o `core` diretamente se for escrever um validador novo: os pacotes de
documento (como o [cpf](/bibliotecas/cpf)) já o trazem como dependência, e o pacote JavaScript
de cada documento reexporta o que você usa no dia a dia (`ReasonCode`, `ValidationException` e
os tipos).

| Linguagem               | Pacote                                                                                               | Requisito   | Código-fonte                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/core`](https://www.npmjs.com/package/@capibr/core)                                         | Node.js 22  | [packages/js/core](https://github.com/capibr/br/tree/main/packages/js/core)         |
| PHP                     | [`capibr/core`](https://packagist.org/packages/capibr/core)                                          | PHP 8.3     | [packages/php/core](https://github.com/capibr/br/tree/main/packages/php/core)       |
| Python                  | [`capibr-core`](https://pypi.org/project/capibr-core/)                                               | Python 3.10 | [packages/python/core](https://github.com/capibr/br/tree/main/packages/python/core) |
| Java                    | [`io.github.capibr:capibr-core`](https://central.sonatype.com/artifact/io.github.capibr/capibr-core) | Java 17     | [packages/java/core](https://github.com/capibr/br/tree/main/packages/java/core)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/core
```

```sh [composer]
composer require capibr/core
```

```sh [pip]
pip install capibr-core
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-core</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-core:0.1.0")
```

:::

Sem dependências. O pacote JavaScript é só ESM; o Python fica no pacote `capibr.core` e traz
tipos (`py.typed`); o Java é o módulo `io.github.capibr.core`, que cada pacote de documento traz
com `requires transitive`.

## Códigos de motivo

Quando uma validação falha, `reason` diz por quê, com um código estável em `snake_case`. Os
códigos são os mesmos em todas as linguagens e nunca são traduzidos: use-os como chave das suas
mensagens. Quando mais de um motivo se aplica, vale o primeiro desta tabela.

| Ordem | Código            | TypeScript                 | PHP                         | Python                       | Java                         | Quando acontece                                                      |
| :---: | ----------------- | -------------------------- | --------------------------- | ---------------------------- | ---------------------------- | -------------------------------------------------------------------- |
|   1   | `invalid_format`  | `ReasonCode.InvalidFormat` | `ReasonCode::InvalidFormat` | `ReasonCode.INVALID_FORMAT`  | `ReasonCode.INVALID_FORMAT`  | Caracteres ou formato errados, ou uma entrada que não é texto.       |
|   2   | `wrong_length`    | `ReasonCode.WrongLength`   | `ReasonCode::WrongLength`   | `ReasonCode.WRONG_LENGTH`    | `ReasonCode.WRONG_LENGTH`    | O tipo de caractere está certo, a quantidade não.                    |
|   3   | `bad_check_digit` | `ReasonCode.BadCheckDigit` | `ReasonCode::BadCheckDigit` | `ReasonCode.BAD_CHECK_DIGIT` | `ReasonCode.BAD_CHECK_DIGIT` | Formato e tamanho certos, mas os dígitos verificadores não conferem. |
|   4   | `unknown_uf`      | `ReasonCode.UnknownUf`     | `ReasonCode::UnknownUf`     | `ReasonCode.UNKNOWN_UF`      | `ReasonCode.UNKNOWN_UF`      | O estado (UF) a que o documento se refere não existe.                |
|   5   | `known_invalid`   | `ReasonCode.KnownInvalid`  | `ReasonCode::KnownInvalid`  | `ReasonCode.KNOWN_INVALID`   | `ReasonCode.KNOWN_INVALID`   | Sequência reservada que nunca é emitida, como `111.111.111-11`.      |
|   6   | `denied`          | `ReasonCode.Denied`        | `ReasonCode::Denied`        | `ReasonCode.DENIED`          | `ReasonCode.DENIED`          | O valor está numa lista de bloqueio passada por quem chamou.         |

No Python, `ReasonCode` é um enum de `str`: `ReasonCode.BAD_CHECK_DIGIT == 'bad_check_digit'` é
`True`. No Java, `ReasonCode.BAD_CHECK_DIGIT.code()` (e o `toString()`) devolve `'bad_check_digit'`.

A lista oficial, com a ordem, fica em
[`spec/schema/reasons.json`](https://github.com/capibr/br/blob/main/spec/schema/reasons.json) e é
conferida pelos testes de paridade de cada linguagem.

## O resultado (`ValidationResult`)

::: code-group

```ts [TypeScript]
interface ValidationResult {
    readonly valid: boolean;
    readonly reason: ReasonCode | null; // null quando valid é true
    readonly normalized: string; // o valor sem máscara, válido ou não
    readonly meta: DocumentMeta | null; // só em valores válidos
}
```

```php [PHP]
final readonly class ValidationResult
{
    public bool $valid;
    public ?ReasonCode $reason;    // null quando valid é true
    public string $normalized;     // o valor sem máscara, válido ou não
    public ?DocumentMeta $meta;    // só em valores válidos
}
```

```python [Python]
@dataclass(frozen=True)
class ValidationResult:
    valid: bool
    reason: ReasonCode | None   # None quando valid é True
    normalized: str             # o valor sem máscara, válido ou não
    meta: DocumentMeta | None   # só em valores válidos
```

```java [Java]
public record ValidationResult(
        boolean valid,
        ReasonCode reason,   // null quando valid é true
        String normalized,   // o valor sem máscara, válido ou não
        DocumentMeta meta) { // só em valores válidos
}
```

:::

No Python, `to_dict()` devolve o resultado no mesmo formato do objeto do TypeScript, e os campos
de `DocumentMeta` usam `snake_case` (`key_type`, `is_head_office`, `is_alphanumeric`). No Java,
`ValidationResult` e `DocumentMeta` são records (`result.reason()`, `result.meta().keyType()`), e
`toMap()` devolve o mesmo formato do objeto do TypeScript.

## Metadados (`DocumentMeta`)

O que dá para saber pelo próprio número, sem consultar nenhum serviço. O formato é fixo: todos
os campos existem sempre, e os que não fazem sentido para o documento ficam `null`. No
TypeScript, monte um com `documentMeta({ uf: 'SP' })`, que preenche o resto com `null`.

| Campo            | Tipo              | Usado por                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `uf`             | `string \| null`  | CPF (região fiscal, como `ES-RJ`), IE, [chave de NF-e](/bibliotecas/chave-nfe) (UF do emitente), [telefone](/bibliotecas/phone) (estado do DDD) e [RG](/bibliotecas/rg) (estado emissor)                                                                                                                                                                                                                                                                    |
| `type`           | `string \| null`  | [CNS](/bibliotecas/cns) (`definitive` ou `provisional`), [certidão](/bibliotecas/certidao) (`birth`, `marriage`, `death`, `stillbirth`, `other`), [boleto](/bibliotecas/boleto) (`bank` ou `collection`), [Pix copia e cola](/bibliotecas/pix-copia-e-cola) (`static` ou `dynamic`), [chave de NF-e](/bibliotecas/chave-nfe) (o modelo, como `nfe`), [telefone](/bibliotecas/phone) (`mobile`, `landline` e outros) e [RG](/bibliotecas/rg) (`rg` ou `cin`) |
| `brand`          | `string \| null`  | [Cartão](/bibliotecas/payment-card) (bandeira pelo BIN)                                                                                                                                                                                                                                                                                                                                                                                                     |
| `keyType`        | `string \| null`  | Pix e [Pix copia e cola](/bibliotecas/pix-copia-e-cola) (`cpf`, `cnpj`, `email`, `phone`, `evp`)                                                                                                                                                                                                                                                                                                                                                            |
| `isHeadOffice`   | `boolean \| null` | CNPJ (matriz ou filial)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `isAlphanumeric` | `boolean \| null` | CNPJ e [chave de NF-e](/bibliotecas/chave-nfe) (CNPJ com letras)                                                                                                                                                                                                                                                                                                                                                                                            |
| `pattern`        | `string \| null`  | [Placa](/bibliotecas/license-plate) (`mercosul` ou `old`)                                                                                                                                                                                                                                                                                                                                                                                                   |

## A classe base (`AbstractValidatableDocument`)

Todo documento estende esta classe e implementa só a regra dele. A classe cuida do resto:

| Método              | O que faz                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `validate()`        | Devolve o `ValidationResult` completo.                                                         |
| `isValid()`         | Atalho para `validate().valid`.                                                                |
| `validateOrFail()`  | Lança `ValidationException` com o motivo quando o valor é inválido.                            |
| `allowList(values)` | Aceita esses valores à força, antes de qualquer regra (sem `meta`).                            |
| `denyList(values)`  | Recusa esses valores com `denied`.                                                             |
| `raw()`             | O valor como foi passado.                                                                      |
| `strip()`           | O valor sem máscara.                                                                           |
| `format()`          | O valor com a máscara do documento; se não couber na máscara, devolve sem máscara. Não valida. |

As listas de permissão e bloqueio ignoram a máscara: `'529.982.247-25'` na lista bate com
`'52998224725'` na entrada, e vice-versa.

Para criar um documento novo, implemente `documentName()` e `doValidate()` e, se fizer sentido,
`sanitize()`, `mask()` e `extractMeta()`:

::: code-group

```ts [TypeScript]
import { AbstractValidatableDocument, ReasonCode } from '@capibr/core';

class Placa extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'placa';
    }

    protected doValidate(): ReasonCode | null {
        return this.strip().length === 7 ? null : ReasonCode.WrongLength;
    }
}

new Placa('ABC-1234').validate();
// { valid: false, reason: 'wrong_length', normalized: '1234', meta: null }
```

```php [PHP]
use Capibr\Core\Contracts\AbstractValidatableDocument;
use Capibr\Core\Contracts\ReasonCode;

final class Placa extends AbstractValidatableDocument
{
    protected function documentName(): string
    {
        return 'placa';
    }

    protected function doValidate(): ?ReasonCode
    {
        return strlen($this->strip()) === 7 ? null : ReasonCode::WrongLength;
    }
}

(new Placa('ABC-1234'))->validate()->reason; // ReasonCode::WrongLength
```

```python [Python]
from capibr.core import AbstractValidatableDocument, ReasonCode


class Placa(AbstractValidatableDocument):
    def _document_name(self) -> str:
        return "placa"

    def _do_validate(self) -> ReasonCode | None:
        return None if len(self.strip()) == 7 else ReasonCode.WRONG_LENGTH


Placa("ABC-1234").validate()
# ValidationResult(valid=False, reason=<ReasonCode.WRONG_LENGTH: 'wrong_length'>,
#                  normalized='1234', meta=None)
```

```java [Java]
import io.github.capibr.core.AbstractValidatableDocument;
import io.github.capibr.core.ReasonCode;
import java.util.Optional;

final class Placa extends AbstractValidatableDocument {
    Placa(String value) {
        super(value);
    }

    @Override
    protected String documentName() {
        return "placa";
    }

    @Override
    protected Optional<ReasonCode> doValidate() {
        return strip().length() == 7 ? Optional.empty() : Optional.of(ReasonCode.WRONG_LENGTH);
    }
}

new Placa("ABC-1234").validate();
// ValidationResult[valid=false, reason=wrong_length, normalized=1234, meta=null]
```

:::

No Python os métodos que a subclasse implementa começam com `_` (`_document_name()`,
`_do_validate()`, `_sanitize()`, `_mask()` e `_extract_meta()`), e os públicos usam
`snake_case`: `is_valid()`, `validate_or_fail()`, `allow_list()` e `deny_list()`. No Java,
`doValidate()` devolve um `Optional<ReasonCode>` (vazio quando o valor é válido), e as listas
aceitam vários valores (`allowList("a", "b")`) ou qualquer `Iterable<String>`.

O `normalized` acima é `'1234'` porque o `sanitize()` padrão mantém só os dígitos. Um documento
com letras (placa, CNPJ alfanumérico) sobrescreve `sanitize()`.

No TypeScript, uma entrada que não é texto (`null`, número, objeto), vinda de código JavaScript
sem tipos, nunca lança erro: o resultado é `invalid_format`. O mesmo vale para um valor que não é
`str` no Python e para `null` no Java.

## Exceção (`ValidationException`)

Lançada por `validateOrFail()`. Carrega o documento, o motivo e o valor normalizado, para você
decidir pelo código sem ler a mensagem.

::: code-group

```ts [TypeScript]
import { ValidationException } from '@capibr/core';

try {
    doc.validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.document; // 'cpf'
        e.reason; // 'known_invalid'
        e.normalized; // '11111111111'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;

try {
    $doc->validateOrFail();
} catch (ValidationException $e) {
    $e->document;   // 'cpf'
    $e->reason;     // ReasonCode::KnownInvalid
    $e->normalized; // '11111111111'
}
```

```python [Python]
from capibr.core import ValidationError

try:
    doc.validate_or_fail()
except ValidationError as e:
    e.document    # 'cpf'
    e.reason      # ReasonCode.KNOWN_INVALID
    e.normalized  # '11111111111'
```

```java [Java]
import io.github.capibr.core.ValidationException;

try {
    doc.validateOrFail();
} catch (ValidationException e) {
    e.document();   // "cpf"
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.normalized(); // "11111111111"
}
```

:::

No Python a exceção se chama `ValidationError` e também é exportada como `ValidationException`. No
Java, `ValidationException` é uma exceção não checada, com `document()`, `reason()` e
`normalized()`.

## A regra de UF

Todo pacote que recebe a sigla de um estado lê a UF do mesmo jeito: [`ie`](/bibliotecas/ie),
[`holidays`](/bibliotecas/holidays), [`business-days`](/bibliotecas/business-days),
[`ddd`](/bibliotecas/ddd) (`byUf`), [`rg`](/bibliotecas/rg), [`ibge`](/bibliotecas/ibge),
[`fake-data`](/bibliotecas/fake-data) e a opção `--uf` da [CLI](/bibliotecas/cli). Das pontas saem
só espaço, tabulação, quebra de linha, retorno de carro, NUL e tabulação vertical (o que o `trim()`
do PHP tira), só as letras ASCII mudam de caixa e o resultado precisa ser uma das 27 UFs. Nada de
dentro do valor é removido: `' sp '` vale `'SP'`, mas `'S P'`, uma sigla com espaço sem quebra
(U+00A0) e `'ＳＰ'` (letras de largura total) não são estado. Um valor recusado falha do jeito que
cada pacote já falha com uma UF desconhecida (`unknown_uf`, uma exceção ou uma lista vazia).

| TypeScript        | PHP                  | Python             | Java               | O que faz                                                           |
| ----------------- | -------------------- | ------------------ | ------------------ | ------------------------------------------------------------------- |
| `normalizeUf(uf)` | `Uf::normalize($uf)` | `normalize_uf(uf)` | `Uf.normalize(uf)` | A sigla em maiúsculas, ou `null` (`None`, `Optional` vazio no Java) |
| `UFS`             | `Uf::ALL`            | `UFS`              | `Uf.ALL`           | As 27 siglas, em ordem alfabética                                   |

::: code-group

```ts [TypeScript]
import { UFS, normalizeUf } from '@capibr/core';

normalizeUf(' mt '); // 'MT'
normalizeUf('S P'); // null
UFS.length; // 27
```

```php [PHP]
use Capibr\Core\Support\Uf;

Uf::normalize(' mt '); // 'MT'
Uf::normalize('S P');  // null
count(Uf::ALL);        // 27
```

```python [Python]
from capibr.core import UFS, normalize_uf

normalize_uf(" mt ")  # 'MT'
normalize_uf("S P")  # None
len(UFS)  # 27
```

```java [Java]
import io.github.capibr.core.Uf;

Uf.normalize(" mt "); // Optional[MT]
Uf.normalize("S P");  // Optional.empty
Uf.ALL.size();        // 27
```

:::

O [`holidays`](/bibliotecas/holidays) não depende do core e guarda uma cópia da mesma regra.

## Aleatórios

Usados pelos geradores de documentos de teste. Não servem para criptografia.

| TypeScript                          | PHP                                           | Python                             | Java                                        | O que faz                                                   |
| ----------------------------------- | --------------------------------------------- | ---------------------------------- | ------------------------------------------- | ----------------------------------------------------------- |
| `randomInt(min, max)`               | `Random::randomInt($min, $max)`               | `random_int(minimum, maximum)`     | `RandomSource.randomInt(min, max)`          | Inteiro aleatório entre `min` e `max`, incluindo os dois.   |
| `randomDigits(length, prefix = '')` | `Random::randomDigits($length, $prefix = '')` | `random_digits(length, prefix="")` | `RandomSource.randomDigits(length, prefix)` | Texto com `length` dígitos aleatórios, mantendo um prefixo. |

No PHP a classe fica em `Capibr\Core\Support\Random`. No Python, `use_source()` troca a fonte dos
números: `use_source(random.Random(42).randint)` deixa a geração repetível, e `use_source(None)`
volta ao padrão. No Java, `RandomSource.useSource(...)` faz o mesmo, e
`RandomSource.fromUnitInterval(new java.util.Random(42)::nextDouble)` dá uma fonte com semente.
