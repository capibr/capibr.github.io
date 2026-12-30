---
description: Como validar a Inscrição Estadual (IE) dos 27 estados, com o tamanho e o dígito verificador de cada um, em TypeScript, PHP, Python e Java.
---

# Inscrição Estadual: como validar a IE de cada estado

Cada estado tem a sua regra de Inscrição Estadual: tamanho, prefixo e cálculo do dígito
verificador mudam de um para outro. SP tem 12 dígitos e o produtor rural começa com `P`, MG tem 13
com um dígito em módulo 10 e outro em módulo 11, RJ tem 8. Por isso uma IE só se valida junto com
o estado.

::: tip Teste sem instalar
Escolha o estado e cole a inscrição nas [ferramentas online](/ferramentas/). Nada do que você
digita sai da página.
:::

## O que a validação confere

- O tamanho e o prefixo do estado.
- O dígito verificador, ou os dois, pela regra do estado.
- Os formatos antigos que ainda circulam, como os 14 dígitos de PE e os 9 de RO.

Ela confere a forma do número. Se a inscrição existe e está ativa, só a SEFAZ do estado ou o
Sintegra respondem. A tabela com a regra de cada estado está na página do pacote
[`ie`](/bibliotecas/ie).

## Com a Capibr

O estado pode vir como sigla (`'SP'`) ou como o código do IBGE (`35`).

::: code-group

```ts [TypeScript]
import { generate, isValid, validate } from '@capibr/ie';

isValid('343.173.196.450', 'SP'); // true
isValid('P-01100424.3/002', 'SP'); // true (produtor rural)
isValid('062.307.904/0081', 31); // true (MG pelo código do IBGE)
validate('343.173.196.451', 'SP').reason; // 'bad_check_digit'
generate('BA'); // uma IE válida da Bahia, para testes
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::isValidValue('343.173.196.450', 'SP');                 // true
Ie::isValidValue('062.307.904/0081', 31);                  // true (MG pelo código do IBGE)
Ie::validateValue('343.173.196.451', 'SP')->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import ie

ie.is_valid("343.173.196.450", "SP")  # True
ie.is_valid("343173196450", 35)  # True (código do IBGE)
ie.validate("343.173.196.451", "SP").reason  # ReasonCode.BAD_CHECK_DIGIT
ie.generate("MG")  # uma IE válida de Minas Gerais, para testes
```

```java [Java]
import io.github.capibr.ie.Ie;
import io.github.capibr.ie.StateEnum;

Ie.isValid("343.173.196.450", "SP");             // true
Ie.isValid("343173196450", 35);                  // true (código do IBGE)
Ie.validate("343.173.196.451", "SP").reason();   // ReasonCode.BAD_CHECK_DIGIT
Ie.generate(StateEnum.MG);                       // uma IE válida de Minas Gerais, para testes
```

:::

Para instalar, veja [Começar](/guia/comecar).
