---
description: '@capibr/ibge, capibr/ibge, capibr-ibge e io.github.capibr:capibr-ibge: as 27 UFs e os 5.571 municípios do Brasil pela Divisão Territorial Brasileira do IBGE, com o dígito verificador do código de município e a busca pelo nome sem acento, em TypeScript, PHP, Python e Java.'
---

# ibge <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="ibge" />

Os estados e os municípios do Brasil pela Divisão Territorial Brasileira (DTB) do IBGE: as 27 UFs
com código IBGE, sigla, nome e grande região, e os 5.571 municípios com código IBGE de sete
dígitos, nome, UF e regiões geográficas intermediária e imediata. Também confere o dígito
verificador do código de município e busca municípios pelo nome, sem diferença de acento.
Funciona offline, com a tabela embutida no pacote.

| Linguagem               | Pacote                                                                                               | Requisito   | Código-fonte                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/ibge`](https://www.npmjs.com/package/@capibr/ibge)                                         | Node.js 22  | [packages/js/ibge](https://github.com/capibr/br/tree/main/packages/js/ibge)         |
| PHP                     | [`capibr/ibge`](https://packagist.org/packages/capibr/ibge)                                          | PHP 8.3     | [packages/php/ibge](https://github.com/capibr/br/tree/main/packages/php/ibge)       |
| Python                  | [`capibr-ibge`](https://pypi.org/project/capibr-ibge/)                                               | Python 3.10 | [packages/python/ibge](https://github.com/capibr/br/tree/main/packages/python/ibge) |
| Java                    | [`io.github.capibr:capibr-ibge`](https://central.sonatype.com/artifact/io.github.capibr/capibr-ibge) | Java 17     | [packages/java/ibge](https://github.com/capibr/br/tree/main/packages/java/ibge)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use a [consulta online](/ferramentas/#ibge), que roda
este mesmo código. A única dependência é o [`core`](/bibliotecas/core), de onde vem a regra que lê
a sigla da UF.

::: info Uma tabela, não um validador de documento
O `ibge` não segue o desenho dos documentos (`validate()`, `format()`, `generate()`): ele responde
o que a DTB diz de uma UF ou de um município, e se um código de município tem a forma e o dígito
certos.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/ibge
```

```sh [composer]
composer require capibr/ibge
```

```sh [pip]
pip install capibr-ibge
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-ibge</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-ibge:0.1.0")
```

:::

## API em um relance

| O que              | TypeScript                              | PHP                                            | Python                                              | Java                                                                           | Devolve                                                                        |
| ------------------ | --------------------------------------- | ---------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Uma UF             | `findState(codeOrUf)`                   | `Ibge::findState($codeOrUf)`                   | `ibge.find_state(code_or_uf)`                       | `Ibge.findState(codeOrUf)`                                                     | a UF pelo código IBGE (`51`, `'51'`) ou pela sigla (`'MT'`), ou nulo           |
| As 27 UFs          | `states()`                              | `Ibge::states()`                               | `ibge.states()`                                     | `Ibge.states()`                                                                | as UFs em ordem de código IBGE                                                 |
| Um município       | `findMunicipality(code)`                | `Ibge::findMunicipality($code)`                | `ibge.find_municipality(code)`                      | `Ibge.findMunicipality(code)`                                                  | o município do código de sete dígitos, ou nulo se ele não está na tabela       |
| Os municípios      | `municipalities(codeOrUf?)`             | `Ibge::municipalities($codeOrUf = null)`       | `ibge.municipalities(code_or_uf=None)`              | `Ibge.municipalities()`, `Ibge.municipalities(codeOrUf)`                       | todos, ou os de uma UF, em ordem de código; lista vazia para UF que não existe |
| Buscar pelo nome   | `searchMunicipalities(name, codeOrUf?)` | `Ibge::searchMunicipalities($name, $codeOrUf)` | `ibge.search_municipalities(name, code_or_uf=None)` | `Ibge.searchMunicipalities(name)`, `Ibge.searchMunicipalities(name, codeOrUf)` | os municípios cujo nome contém `name`, sem diferença de acento e caixa         |
| Conferir um código | `isValidMunicipalityCode(code)`         | `Ibge::isValidMunicipalityCode($code)`         | `ibge.is_valid_municipality_code(code)`             | `Ibge.isValidMunicipalityCode(code)`                                           | `true` quando o código tem a forma e o dígito verificador certos               |

Nulo é `null` em TypeScript e PHP, `None` em Python e `Optional.empty()` em Java (que devolve
`Optional<StateInfo>` e `Optional<Municipality>`). Em Java, todo método que recebe um código ou uma
UF tem uma versão com `String` e outra com `int`, e as listas são imutáveis.

## Estados e municípios

::: code-group

```ts [TypeScript]
import {
    findMunicipality,
    findState,
    isValidMunicipalityCode,
    municipalities,
    searchMunicipalities,
    states,
} from '@capibr/ibge';

findState('MT'); // { code: 51, uf: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste' }
findState(51); // o mesmo
states().length; // 27

findMunicipality('5103403');
// {
//     code: 5103403,
//     name: 'Cuiabá',
//     uf: 'MT',
//     intermediateRegionCode: 5101,
//     intermediateRegionName: 'Cuiabá',
//     immediateRegionCode: 510001,
//     immediateRegionName: 'Cuiabá',
// }

municipalities('MT').length; // 142
municipalities().length; // 5571

searchMunicipalities('sao paulo').map((m) => m.name);
// ['São Paulo', 'São Paulo de Olivença', 'São Paulo do Potengi', 'São Paulo das Missões']
searchMunicipalities('bom jesus', 'PI').map((m) => m.code); // [2201903]

isValidMunicipalityCode('5103403'); // true
isValidMunicipalityCode('5103404'); // false, o dígito verificador é 3
```

```php [PHP]
use Capibr\Ibge\Ibge;

$mt = Ibge::findState('MT');
$mt?->code;          // 51
$mt?->region;        // Region::CenterWest ('Centro-Oeste')
Ibge::findState(51); // a mesma UF
count(Ibge::states()); // 27

$cuiaba = Ibge::findMunicipality('5103403');
$cuiaba?->name;                   // 'Cuiabá'
$cuiaba?->immediateRegionCode;    // 510001
$cuiaba?->toArray();              // as chaves do TypeScript

count(Ibge::municipalities('MT')); // 142
count(Ibge::municipalities());     // 5571

array_map(fn ($m) => $m->name, Ibge::searchMunicipalities('sao paulo'));
// ['São Paulo', 'São Paulo de Olivença', 'São Paulo do Potengi', 'São Paulo das Missões']

Ibge::isValidMunicipalityCode('5103403'); // true
Ibge::isValidMunicipalityCode('5103404'); // false, o dígito verificador é 3
```

```python [Python]
from capibr import ibge

ibge.find_state("MT")  # StateInfo(code=51, uf='MT', name='Mato Grosso', region='Centro-Oeste')
ibge.find_state(51)  # a mesma UF
len(ibge.states())  # 27

cuiaba = ibge.find_municipality("5103403")
cuiaba.name, cuiaba.immediate_region_code  # ('Cuiabá', 510001)
cuiaba.to_dict()  # as chaves em camelCase do TypeScript

len(ibge.municipalities("MT"))  # 142
len(ibge.municipalities())  # 5571

[m.name for m in ibge.search_municipalities("sao paulo")]
# ['São Paulo', 'São Paulo de Olivença', 'São Paulo do Potengi', 'São Paulo das Missões']

ibge.is_valid_municipality_code("5103403")  # True
ibge.is_valid_municipality_code("5103404")  # False, o dígito verificador é 3
```

```java [Java]
import io.github.capibr.ibge.Ibge;
import io.github.capibr.ibge.Municipality;

Ibge.findState("MT"); // Optional[StateInfo[code=51, uf=MT, name=Mato Grosso, region=Centro-Oeste]]
Ibge.findState(51); // a mesma UF
Ibge.states().size(); // 27

Municipality cuiaba = Ibge.findMunicipality("5103403").orElseThrow();
cuiaba.name(); // "Cuiabá"
cuiaba.immediateRegionCode(); // 510001
cuiaba.toMap(); // as chaves do TypeScript

Ibge.municipalities("MT").size(); // 142
Ibge.municipalities().size(); // 5571

Ibge.searchMunicipalities("sao paulo").stream().map(Municipality::name).toList();
// [São Paulo, São Paulo de Olivença, São Paulo do Potengi, São Paulo das Missões]

Ibge.isValidMunicipalityCode("5103403"); // true
Ibge.isValidMunicipalityCode("5103404"); // false, o dígito verificador é 3
```

:::

`StateInfo` traz `code` (de 11 a 53), `uf`, `name` e `region`, a grande região: `'Norte'`,
`'Nordeste'`, `'Sudeste'`, `'Sul'` ou `'Centro-Oeste'`. Em PHP, `region` é o enum `Region`
(`North`, `Northeast`, `Southeast`, `South` e `CenterWest`, com o nome do IBGE como valor); em
Java, o enum `Region` (`NORTH` a `CENTER_WEST`, com `code()` dando o nome do IBGE).

`Municipality` traz `code`, `name` (como o IBGE escreve, como `Alta Floresta D'Oeste`), `uf`,
`intermediateRegionCode` e `intermediateRegionName` (a região geográfica intermediária, de código de
quatro dígitos) e `immediateRegionCode` e `immediateRegionName` (a imediata, de seis dígitos). Em
Python os campos ficam em snake_case (`immediate_region_code`). Os dois tipos têm `toArray()` em
PHP, `to_dict()` em Python e `toMap()` em Java, com as chaves do TypeScript.

## Como as entradas são lidas

| Entrada             | Exemplos que valem             | Como é lida                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Código de município | `5103403`, `'5103403'`         | Número ou texto com exatamente sete dígitos ASCII. Das pontas de um texto saem só espaço, tabulação, quebra de linha, retorno de carro, NUL e tabulação vertical (o que o `trim()` do PHP tira); `'5103 403'` e dígitos de largura total não valem.                                       |
| UF                  | `51`, `'51'`, `'MT'`, `' mt '` | O código IBGE ou a sigla, lida pela [regra de UF de todos os pacotes](/bibliotecas/core#a-regra-de-uf): só as letras ASCII mudam de caixa e o resultado precisa ser uma das 27 UFs. `'M T'` e `'051'` não valem. Em `municipalities()` e na busca, sem UF (ou com nulo) quer dizer todas. |
| Nome, na busca      | `'sao paulo'`, `'embu guacu'`  | Sem diferença de acento e caixa: tira os acentos, põe em minúscula e troca cada trecho de outros caracteres (espaço, hífen, apóstrofo) por um espaço. `'d oeste'` acha Alta Floresta D'Oeste. Um texto sem letra nem dígito não acha nada.                                                |

A busca devolve primeiro os nomes iguais ao texto, depois os que começam por ele, depois os que o
contêm, cada grupo em ordem de código: `'sao paulo'` dá São Paulo, depois São Paulo de Olivença, São
Paulo do Potengi e São Paulo das Missões.

## O dígito verificador

O sétimo dígito do código de município é verificador. Os seis primeiros dígitos recebem os pesos 1,
2, 1, 2, 1, 2; de um produto com dois dígitos, somam-se os dígitos (2 × 7 = 14 conta 5); o
verificador é o que falta para a soma chegar à dezena seguinte (0 quando ela já é uma dezena).

Para Cuiabá, `510340`: 5 + 2 + 0 + 6 + 4 + 0 = 17, e o verificador é 3, então o código é
`5103403`.

### Os nove códigos fora da regra

Nove municípios da tabela oficial do IBGE têm um sétimo dígito que não bate com essa conta. Eles
existem assim na DTB, então o pacote os aceita como estão:

| Código    | Município              | UF  |
| --------- | ---------------------- | --- |
| `2201919` | Bom Princípio do Piauí | PI  |
| `2201988` | Brejo do Piauí         | PI  |
| `2202251` | Canavieira             | PI  |
| `2611533` | Quixaba                | PE  |
| `3117836` | Cônego Marinho         | MG  |
| `3152131` | Ponto Chique           | MG  |
| `4305871` | Coronel Barros         | RS  |
| `5203939` | Buriti de Goiás        | GO  |
| `5203962` | Buritinópolis          | GO  |

Em palavras simples: `isValidMunicipalityCode()` dá `true` para um código que está na tabela,
mesmo um destes nove, e também para um código fora da tabela que tem sete dígitos, os dois
primeiros de uma UF e o dígito certo pela regra (um município criado depois da data base, por
exemplo). Para saber se o município existe, use `findMunicipality()`.

## Fonte e data de referência

IBGE,
[Divisão Territorial Brasileira](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/estrutura-territorial/23701-divisao-territorial-brasileira.html),
**DTB 2025**, relatório de municípios (`RELATORIO_DTB_BRASIL_2025_MUNICIPIOS.xls`), data base
**31/12/2025**: 27 UFs, 133 regiões geográficas intermediárias, 510 imediatas e 5.571 municípios. O
relatório não traz as siglas das UFs nem as grandes regiões: a sigla vem da tabela de códigos de UF
do IBGE, e a grande região é a do primeiro dígito do código da UF (1 Norte, 2 Nordeste, 3 Sudeste,
4 Sul, 5 Centro-Oeste).

Quando o IBGE publicar uma DTB nova, a tabela do pacote é gerada de novo, nas quatro linguagens de
uma vez, e sai numa versão nova. Os casos de
[`ibge.json`](https://github.com/capibr/br/blob/main/spec/ibge.json) (as 27 UFs, 41 de
`findState()`, 32 de `findMunicipality()`, 52 de `isValidMunicipalityCode()`, 14 de
`municipalities()` e 95 de `searchMunicipalities()`, mais o resumo da tabela inteira) são os que as
quatro linguagens precisam responder igual.
