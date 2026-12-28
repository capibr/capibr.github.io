---
description: Desde julho de 2026 a Receita Federal emite CNPJ com letras. Veja o que muda no cálculo do dígito verificador e como validar o CNPJ alfanumérico em TypeScript, PHP, Python e Java.
---

# CNPJ alfanumérico: o que muda e como validar

Desde julho de 2026 a Receita Federal emite CNPJ alfanumérico. As 12 primeiras posições podem ter
letras de A a Z, e só os dois dígitos verificadores continuam sendo números. Um CNPJ assim tem esta
cara: `12.ABC.345/01DE-35`.

Os CNPJs que já existem não mudam. O que muda é que o seu sistema passa a receber os dois formatos.

::: tip Teste sem instalar
Cole um CNPJ nas [ferramentas online](/ferramentas/) e veja se ele é válido, se é matriz e se é
alfanumérico. Nada do que você digita sai da página.
:::

## O cálculo do dígito verificador

O cálculo continua sendo o módulo 11 com os mesmos pesos. A diferença é o valor de cada caractere:
ele passa a ser o código ASCII menos 48.

| Caractere | Valor no cálculo |
| --------- | ---------------- |
| `0` a `9` | 0 a 9            |
| `A` a `Z` | 17 a 42          |

Para um CNPJ só de números o resultado é o mesmo de antes, então a regra nova não invalida nenhum
CNPJ antigo.

## O que costuma quebrar

- **Banco de dados:** uma coluna numérica não guarda letras. O CNPJ precisa virar texto de 14
  caracteres, e um zero à esquerda deixa de ser problema.
- **Máscara do formulário:** `99.999.999/9999-99` recusa letras. A máscara precisa aceitar
  `A-Z` nas 12 primeiras posições e passar o texto para maiúscula.
- **Validação:** uma expressão como `/^\d{14}$/` recusa o CNPJ novo.
- **Integrações:** arquivos de layout fixo e APIs de terceiros que tratam o CNPJ como número.
- **Dados de teste:** sem CNPJs alfanuméricos nos testes, o problema só aparece em produção.

## Validando com a Capibr

O pacote [`cnpj`](/bibliotecas/cnpj) aceita os dois formatos, com a mesma API nas quatro
linguagens, e gera CNPJs alfanuméricos válidos para os seus testes.

::: code-group

```ts [TypeScript]
import { format, generate, isValid, validate } from '@capibr/cnpj';

isValid('12.ABC.345/01DE-35'); // true
format('12abc34501de35'); // '12.ABC.345/01DE-35'
generate(false, true); // um CNPJ alfanumérico válido, sem máscara

validate('12.ABC.345/01DE-35').meta;
// { ..., isHeadOffice: false, isAlphanumeric: true, ... }
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::isValidValue('12.ABC.345/01DE-35'); // true
Cnpj::formatValue('12abc34501de35');      // '12.ABC.345/01DE-35'
Cnpj::generate(false, true);              // um CNPJ alfanumérico válido, sem máscara

Cnpj::validateValue('12.ABC.345/01DE-35')->meta?->isAlphanumeric; // true
```

```python [Python]
from capibr import cnpj

cnpj.is_valid("12.ABC.345/01DE-35")  # True
cnpj.format("12abc34501de35")  # '12.ABC.345/01DE-35'
cnpj.generate(alphanumeric=True)  # um CNPJ alfanumérico válido, sem máscara

cnpj.validate("12.ABC.345/01DE-35").meta.is_alphanumeric  # True
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.isValid("12.ABC.345/01DE-35");   // true
Cnpj.format("12abc34501de35");        // "12.ABC.345/01DE-35"
Cnpj.generateAlphanumeric();          // um CNPJ alfanumérico válido, sem máscara

Cnpj.validate("12.ABC.345/01DE-35").meta().isAlphanumeric(); // true
```

:::

Para instalar, veja [Começar](/guia/comecar). O código está no
[repositório br](https://github.com/capibr/br), e há
[issues marcadas para a primeira contribuição](https://github.com/capibr/br/labels/good%20first%20issue).
