---
description: '@capibr/ddd, capibr/ddd, capibr-ddd e io.github.capibr:capibr-ddd: os 67 códigos DDD em vigor no Brasil, com o estado e municípios de cada um, pela tabela da Anatel, em TypeScript, PHP, Python e Java.'
---

# ddd <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="ddd" />

Os códigos DDD (Códigos Nacionais) do Brasil, pela tabela da Anatel: os 67 códigos em vigor, o
estado de cada um e municípios atendidos por ele. Funciona offline, com a tabela embutida no
pacote. É a tabela que o [`phone`](/bibliotecas/phone) usa para conferir o DDD de um número.

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/ddd`](https://www.npmjs.com/package/@capibr/ddd)                                         | Node.js 22  | [packages/js/ddd](https://github.com/capibr/br/tree/main/packages/js/ddd)         |
| PHP                     | [`capibr/ddd`](https://packagist.org/packages/capibr/ddd)                                          | PHP 8.3     | [packages/php/ddd](https://github.com/capibr/br/tree/main/packages/php/ddd)       |
| Python                  | [`capibr-ddd`](https://pypi.org/project/capibr-ddd/)                                               | Python 3.10 | [packages/python/ddd](https://github.com/capibr/br/tree/main/packages/python/ddd) |
| Java                    | [`io.github.capibr:capibr-ddd`](https://central.sonatype.com/artifact/io.github.capibr/capibr-ddd) | Java 17     | [packages/java/ddd](https://github.com/capibr/br/tree/main/packages/java/ddd)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [consulta online](/ferramentas/#ddd), que roda este
mesmo código.

::: info Uma tabela, não um validador de documento
O `ddd` não segue o desenho dos documentos (`validate()`, `format()`, `generate()`): ele responde
se um código está em vigor e o que se sabe dele. Para validar um número de telefone inteiro, use
o [`phone`](/bibliotecas/phone).
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/ddd
```

```sh [composer]
composer require capibr/ddd
```

```sh [pip]
pip install capibr-ddd
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-ddd</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-ddd:0.1.0")
```

:::

## API em um relance

| O que                   | TypeScript     | PHP                  | Python              | Java               | Devolve                                                                 |
| ----------------------- | -------------- | -------------------- | ------------------- | ------------------ | ----------------------------------------------------------------------- |
| O código está em vigor? | `isValid(ddd)` | `Ddd::isValid($ddd)` | `ddd.is_valid(ddd)` | `Ddd.isValid(ddd)` | `boolean`                                                               |
| Os dados de um código   | `info(ddd)`    | `Ddd::info($ddd)`    | `ddd.info(ddd)`     | `Ddd.info(ddd)`    | `{ ddd, uf, ufs, cities }`, ou `null` quando o código não está em vigor |
| Os códigos de um estado | `byUf(uf)`     | `Ddd::byUf($uf)`     | `ddd.by_uf(uf)`     | `Ddd.byUf(uf)`     | os códigos em ordem crescente; `[]` para um estado que não existe       |
| Todos os códigos        | `all()`        | `Ddd::all()`         | `ddd.all()`         | `Ddd.all()`        | os 67 códigos em vigor, em ordem crescente                              |

`ddd` pode ser número (`11`) ou texto com dois dígitos, com espaços e parênteses em volta e um `0`
de prefixo nacional na frente (`' (011) '`). `uf` é a sigla do estado, pela
[regra de UF](/bibliotecas/core#a-regra-de-uf) (`' sp '` vale `'SP'`, mas `'S P'` não, e uma sigla que não é
de estado dá uma lista vazia).

## Conferir e consultar um código

::: code-group

```ts [TypeScript]
import { info, isValid } from '@capibr/ddd';

isValid('11'); // true
isValid('(61)'); // true
isValid('011'); // true (o 0 do prefixo nacional é aceito)
isValid(52); // false (52 não é um código em vigor)

info('61');
// {
//   ddd: '61',
//   uf: 'DF',
//   ufs: ['DF', 'GO'],
//   cities: ['Brasília', 'Luziânia', 'Valparaíso de Goiás'],
// }

info('65'); // { ddd: '65', uf: 'MT', ufs: ['MT'], cities: ['Cuiabá', 'Várzea Grande'] }
info('20'); // null
```

```php [PHP]
use Capibr\Ddd\Ddd;

Ddd::isValid('11');  // true
Ddd::isValid('011'); // true
Ddd::isValid(52);    // false

$info = Ddd::info('61');
$info->uf;     // 'DF'
$info->ufs;    // ['DF', 'GO']
$info->cities; // ['Brasília', 'Luziânia', 'Valparaíso de Goiás']

Ddd::info('20'); // null
```

```python [Python]
from capibr import ddd

ddd.is_valid("11")    # True
ddd.is_valid("(61)")  # True
ddd.is_valid("011")   # True (o 0 do prefixo nacional é aceito)
ddd.is_valid(52)      # False (52 não é um código em vigor)

ddd.info("61")
# DddInfo(ddd='61', uf='DF', ufs=('DF', 'GO'),
#         cities=('Brasília', 'Luziânia', 'Valparaíso de Goiás'))

ddd.info("65").cities  # ('Cuiabá', 'Várzea Grande')
ddd.info("20")         # None
```

```java [Java]
import io.github.capibr.ddd.Ddd;

Ddd.isValid("11");   // true
Ddd.isValid("(61)"); // true
Ddd.isValid("011");  // true (o 0 do prefixo nacional é aceito)
Ddd.isValid(52);     // false (52 não é um código em vigor)

Ddd.info("61").orElseThrow();
// DddInfo[ddd=61, uf=DF, ufs=[DF, GO], cities=[Brasília, Luziânia, Valparaíso de Goiás]]

Ddd.info("65").orElseThrow().cities(); // [Cuiabá, Várzea Grande]
Ddd.info("20");                        // Optional.empty
```

:::

Em `DddInfo`:

- `uf` é o estado ao qual o código pertence.
- `ufs` lista todos os estados com algum município no código, pela tabela da Anatel. Quase
  sempre é só `uf`; o `61` atende o Distrito Federal e 12 municípios de Goiás do entorno de
  Brasília (Águas Lindas de Goiás, Luziânia, Valparaíso de Goiás e outros).
- `cities` traz municípios do código lidos nas tabelas da Anatel, a capital primeiro quando o
  código a atende, depois sedes regionais. **Não é a lista completa de municípios.**

## Os códigos de um estado

`byUf()` devolve os códigos usados no estado, inclusive os que pertencem a outro estado mas
atendem municípios dele (o `61` aparece em GO).

::: code-group

```ts [TypeScript]
import { all, byUf } from '@capibr/ddd';

byUf('SP'); // ['11', '12', '13', '14', '15', '16', '17', '18', '19']
byUf('go'); // ['61', '62', '64']
byUf('XX'); // []
all().length; // 67
```

```php [PHP]
use Capibr\Ddd\Ddd;

Ddd::byUf('SP');    // ['11', '12', '13', '14', '15', '16', '17', '18', '19']
Ddd::byUf('go');    // ['61', '62', '64']
count(Ddd::all());  // 67
```

```python [Python]
from capibr import ddd

ddd.by_uf("SP")  # ['11', '12', '13', '14', '15', '16', '17', '18', '19']
ddd.by_uf("go")  # ['61', '62', '64']
ddd.by_uf("XX")  # []
len(ddd.all())   # 67
```

```java [Java]
import io.github.capibr.ddd.Ddd;

Ddd.byUf("SP");   // [11, 12, 13, 14, 15, 16, 17, 18, 19]
Ddd.byUf("go");   // [61, 62, 64]
Ddd.byUf("XX");   // []
Ddd.all().size(); // 67
```

:::

### Os 67 DDDs por estado

| UF  | DDDs                       | UF  | DDDs                               |
| --- | -------------------------- | --- | ---------------------------------- |
| AC  | 68                         | PA  | 91, 93, 94                         |
| AL  | 82                         | PB  | 83                                 |
| AM  | 92, 97                     | PE  | 81, 87                             |
| AP  | 96                         | PI  | 86, 89                             |
| BA  | 71, 73, 74, 75, 77         | PR  | 41, 42, 43, 44, 45, 46             |
| CE  | 85, 88                     | RJ  | 21, 22, 24                         |
| DF  | 61                         | RN  | 84                                 |
| ES  | 27, 28                     | RO  | 69                                 |
| GO  | 62, 64 (e o 61, do DF)     | RR  | 95                                 |
| MA  | 98, 99                     | RS  | 51, 53, 54, 55                     |
| MG  | 31, 32, 33, 34, 35, 37, 38 | SC  | 47, 48, 49                         |
| MS  | 67                         | SE  | 79                                 |
| MT  | 65, 66                     | SP  | 11, 12, 13, 14, 15, 16, 17, 18, 19 |
|     |                            | TO  | 63                                 |

Esses códigos, os estados e os municípios de cada um estão em
[`ddd.json`](https://github.com/capibr/br/blob/main/spec/ddd.json), com 124 casos de `info()` e os
33 de `byUf()`, e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente
essas respostas.

## Quando a tabela muda

A Anatel republica o Plano Geral de Códigos Nacionais por despacho (o vigente é o Despacho
Decisório nº 17/2025/PRRE/SPR). A tabela foi lida em 23/12/2026; quando um código mudar, a tabela
do pacote é atualizada numa versão nova. Desde janeiro de 2026 as áreas locais da telefonia fixa
passam a ser as dos 67 códigos DDD.

## Fontes

- Anatel,
  [Resolução nº 749, de 15 de março de 2022](https://informacoes.anatel.gov.br/legislacao/resolucoes/2022/1641-resolucao-749)
  (Regulamento de Numeração): arts. 10, III, e 15 (o Código Nacional tem dois dígitos, de 1 a 9
  cada) e a tabela do Plano Geral de Códigos Nacionais (PGCN), de município, UF e código. É dela
  que vêm os códigos, os estados e os municípios.
- Anatel,
  [Resolução nº 755, de 11 de outubro de 2022](https://informacoes.anatel.gov.br/legislacao/resolucoes/2022/1745-resolucao-755),
  Anexo II (Áreas Locais por região metropolitana, com o Código Nacional de cada município) e
  art. 8º do Anexo I (cada Área de Numeração tem um Código Nacional e não passa do limite do
  estado, salvo exceções).
- Agência Gov,
  [implementação das novas áreas locais da telefonia fixa](https://agenciagov.ebc.com.br/noticias/202601/implementacao-das-novas-areas-locais-da-telefonia-fixa-comeca-em-janeiro-com-reducao-de-4-118-para-67-areas)
  (janeiro de 2026): as áreas locais passam a ser as dos 67 códigos DDD.
