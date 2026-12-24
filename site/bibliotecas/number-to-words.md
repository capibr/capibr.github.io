---
description: '@capibr/number-to-words, capibr/number-to-words, capibr-number-to-words e io.github.capibr:capibr-number-to-words: números, valores em reais e ordinais por extenso em português do Brasil, com as regras do "e", o feminino e o "de reais" dos milhões, em TypeScript, PHP, Python e Java.'
---

# number-to-words <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="number-to-words" />

Números, valores em reais e ordinais por extenso em português do Brasil: cardinais até 999
quatrilhões, com as regras do "e", o feminino e o "de reais" dos milhões, como num cheque, num
contrato ou numa nota promissória. O pacote não tem dependências, nem mesmo o `core`.

| Linguagem               | Pacote                                                                                                                     | Requisito   | Código-fonte                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/number-to-words`](https://www.npmjs.com/package/@capibr/number-to-words)                                         | Node.js 22  | [packages/js/number-to-words](https://github.com/capibr/br/tree/main/packages/js/number-to-words)         |
| PHP                     | [`capibr/number-to-words`](https://packagist.org/packages/capibr/number-to-words)                                          | PHP 8.3     | [packages/php/number-to-words](https://github.com/capibr/br/tree/main/packages/php/number-to-words)       |
| Python                  | [`capibr-number-to-words`](https://pypi.org/project/capibr-number-to-words/)                                               | Python 3.10 | [packages/python/number-to-words](https://github.com/capibr/br/tree/main/packages/python/number-to-words) |
| Java                    | [`io.github.capibr:capibr-number-to-words`](https://central.sonatype.com/artifact/io.github.capibr/capibr-number-to-words) | Java 17     | [packages/java/number-to-words](https://github.com/capibr/br/tree/main/packages/java/number-to-words)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [conversor online](/ferramentas/#number-to-words),
que roda este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/number-to-words
```

```sh [composer]
composer require capibr/number-to-words
```

```sh [pip]
pip install capibr-number-to-words
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-number-to-words</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-number-to-words:0.1.0")
```

:::

## API em um relance

| O que              | TypeScript                 | PHP                                                              | Python                                                            | Java                                             | Devolve                                                        |
| ------------------ | -------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| Número por extenso | `cardinal(value, options)` | `NumberToWords::cardinal($value, $feminine, $alternateFourteen)` | `number_to_words.cardinal(value, feminine=, alternate_fourteen=)` | `NumberToWords.cardinal(value, CardinalOptions)` | um inteiro por extenso, de zero a 999 quatrilhões (18 dígitos) |
| Valor em reais     | `currency(value, options)` | `NumberToWords::currency($value, $alternateFourteen)`            | `number_to_words.currency(value, alternate_fourteen=)`            | `NumberToWords.currency(value, CurrencyOptions)` | um valor em reais por extenso                                  |
| Ordinal            | `ordinal(value, options)`  | `NumberToWords::ordinal($value, $feminine)`                      | `number_to_words.ordinal(value, feminine=)`                       | `NumberToWords.ordinal(value, OrdinalOptions)`   | um ordinal por extenso, de 1 a 1.999                           |

`value` aceita número inteiro (no TypeScript, `number` seguro ou `bigint`) ou um texto só com
dígitos ASCII e um sinal de menos opcional (`'-0012'`). As opções são `feminine` (em `cardinal()` e
`ordinal()`) e `alternateFourteen` (em `cardinal()` e `currency()`); no TypeScript vêm num objeto e
no PHP são argumentos, que dá para passar pelo nome; no Python são argumentos nomeados
(`feminine=True`) e no Java, um `CardinalOptions`, `CurrencyOptions` ou `OrdinalOptions`. No Java,
`value` é um `long`, um `BigInteger` ou um texto. Valor fora do formato ou do intervalo lança
`RangeError` no TypeScript, `InvalidArgumentException` no PHP, `ValueError` no Python e
`IllegalArgumentException` no Java; tipo errado lança `TypeError`.

## Números

::: code-group

```ts [TypeScript]
import { cardinal } from '@capibr/number-to-words';

cardinal(1200); // 'mil e duzentos'
cardinal(1409); // 'mil quatrocentos e nove'
cardinal(672049); // 'seiscentos e setenta e dois mil e quarenta e nove'
cardinal(2_000_000); // 'dois milhões'
cardinal(1200000); // 'um milhão e duzentos mil'
cardinal(200_000, { feminine: true }); // 'duzentas mil'
cardinal(14); // 'catorze'
cardinal(14, { alternateFourteen: true }); // 'quatorze'
cardinal(-5); // 'menos cinco'
cardinal(123456789n); // 'cento e vinte e três milhões quatrocentos e cinquenta e seis mil setecentos e oitenta e nove'
cardinal('999999999999999999'); // o maior: 'novecentos e noventa e nove quatrilhões ...'
```

```php [PHP]
use Capibr\NumberToWords\NumberToWords;

NumberToWords::cardinal(1200);                      // 'mil e duzentos'
NumberToWords::cardinal(200000, feminine: true);    // 'duzentas mil'
NumberToWords::cardinal(14, alternateFourteen: true);        // 'quatorze'
NumberToWords::cardinal('999999999999999999');      // 'novecentos e noventa e nove quatrilhões ...'
```

```python [Python]
from capibr import number_to_words

number_to_words.cardinal(1200)                    # 'mil e duzentos'
number_to_words.cardinal(1409)                    # 'mil quatrocentos e nove'
number_to_words.cardinal(672049)                  # 'seiscentos e setenta e dois mil e quarenta e nove'
number_to_words.cardinal(2_000_000)               # 'dois milhões'
number_to_words.cardinal(1200000)                 # 'um milhão e duzentos mil'
number_to_words.cardinal(200_000, feminine=True)  # 'duzentas mil'
number_to_words.cardinal(14)                      # 'catorze'
number_to_words.cardinal(14, alternate_fourteen=True)       # 'quatorze'
number_to_words.cardinal(-5)                      # 'menos cinco'
number_to_words.cardinal("999999999999999999")    # o maior: 'novecentos e noventa e nove quatrilhões ...'
```

```java [Java]
import io.github.capibr.numbertowords.NumberToWords;
import io.github.capibr.numbertowords.CardinalOptions;

NumberToWords.cardinal(1200);                                                 // "mil e duzentos"
NumberToWords.cardinal(1409);                                                 // "mil quatrocentos e nove"
NumberToWords.cardinal(672049); // "seiscentos e setenta e dois mil e quarenta e nove"
NumberToWords.cardinal(2_000_000);                                            // "dois milhões"
NumberToWords.cardinal(1200000);                                              // "um milhão e duzentos mil"
NumberToWords.cardinal(200_000, CardinalOptions.defaults().withFeminine(true)); // "duzentas mil"
NumberToWords.cardinal(14);                                                   // "catorze"
NumberToWords.cardinal(14, CardinalOptions.defaults().withAlternateFourteen(true));      // "quatorze"
NumberToWords.cardinal(-5);                                                   // "menos cinco"
NumberToWords.cardinal("999999999999999999"); // o maior: "novecentos e noventa e nove quatrilhões ..."
```

:::

## Valores em reais

Em `currency()`, um número inteiro é um valor em **centavos**, para fugir dos erros de ponto
flutuante (`currency(150)` é R$ 1,50). Um texto é um valor em **reais** com até duas casas decimais
depois de ponto ou vírgula (`'1.50'`, `'1,5'`), sem separador de milhar e sem `R$`.

::: code-group

```ts [TypeScript]
import { currency } from '@capibr/number-to-words';

currency(150); // 'um real e cinquenta centavos' (um número é um valor em centavos)
currency(100); // 'um real'
currency(1); // 'um centavo'
currency(0); // 'zero reais'
currency('1458,46'); // 'mil quatrocentos e cinquenta e oito reais e quarenta e seis centavos'
currency('1000000'); // 'um milhão de reais' (um texto é um valor em reais)
currency('1500000'); // 'um milhão e quinhentos mil reais'
currency('1000000,01'); // 'um milhão de reais e um centavo'
currency(-1450); // 'menos catorze reais e cinquenta centavos'
currency('1.234'); // RangeError: três casas decimais (ponto de milhar não é aceito)
```

```php [PHP]
use Capibr\NumberToWords\NumberToWords;

NumberToWords::currency(150);       // 'um real e cinquenta centavos'
NumberToWords::currency('1000000'); // 'um milhão de reais'
NumberToWords::currency('1.234');   // InvalidArgumentException
```

```python [Python]
from capibr import number_to_words

number_to_words.currency(150)           # 'um real e cinquenta centavos' (um int é um valor em centavos)
number_to_words.currency(100)           # 'um real'
number_to_words.currency(1)             # 'um centavo'
number_to_words.currency(0)             # 'zero reais'
number_to_words.currency("1458,46")  # 'mil quatrocentos e cinquenta e oito reais e quarenta e seis centavos'
number_to_words.currency("1000000")     # 'um milhão de reais' (um texto é um valor em reais)
number_to_words.currency("1500000")     # 'um milhão e quinhentos mil reais'
number_to_words.currency("1000000,01")  # 'um milhão de reais e um centavo'
number_to_words.currency(-1450)         # 'menos catorze reais e cinquenta centavos'
number_to_words.currency("1.234")       # ValueError: três casas decimais (ponto de milhar não é aceito)
```

```java [Java]
import io.github.capibr.numbertowords.NumberToWords;

NumberToWords.currency(150); // "um real e cinquenta centavos" (um número é um valor em centavos)
NumberToWords.currency(100); // "um real"
NumberToWords.currency(1);   // "um centavo"
NumberToWords.currency(0);   // "zero reais"
NumberToWords.currency("1458,46");
// "mil quatrocentos e cinquenta e oito reais e quarenta e seis centavos"
NumberToWords.currency("1000000");    // "um milhão de reais" (um texto é um valor em reais)
NumberToWords.currency("1500000");    // "um milhão e quinhentos mil reais"
NumberToWords.currency("1000000,01"); // "um milhão de reais e um centavo"
NumberToWords.currency(-1450);        // "menos catorze reais e cinquenta centavos"
NumberToWords.currency("1.234");      // IllegalArgumentException: três casas decimais
```

:::

## Ordinais

`ordinal()` escreve de 1 a 1.999, sem hífen.

::: code-group

```ts [TypeScript]
import { ordinal } from '@capibr/number-to-words';

ordinal(21); // 'vigésimo primeiro'
ordinal(21, { feminine: true }); // 'vigésima primeira'
ordinal(324); // 'tricentésimo vigésimo quarto'
ordinal(1089); // 'milésimo octogésimo nono'
ordinal(2000); // RangeError: An ordinal goes from 1 to 1999.
```

```php [PHP]
use Capibr\NumberToWords\NumberToWords;

NumberToWords::ordinal(21, feminine: true); // 'vigésima primeira'
NumberToWords::ordinal(2000);               // InvalidArgumentException
```

```python [Python]
from capibr import number_to_words

number_to_words.ordinal(21)                 # 'vigésimo primeiro'
number_to_words.ordinal(21, feminine=True)  # 'vigésima primeira'
number_to_words.ordinal(324)                # 'tricentésimo vigésimo quarto'
number_to_words.ordinal(1089)               # 'milésimo octogésimo nono'
number_to_words.ordinal(2000)               # ValueError: An ordinal goes from 1 to 1999.
```

```java [Java]
import io.github.capibr.numbertowords.NumberToWords;
import io.github.capibr.numbertowords.OrdinalOptions;

NumberToWords.ordinal(21);                                               // "vigésimo primeiro"
NumberToWords.ordinal(21, OrdinalOptions.defaults().withFeminine(true)); // "vigésima primeira"
NumberToWords.ordinal(324);                                              // "tricentésimo vigésimo quarto"
NumberToWords.ordinal(1089);                                             // "milésimo octogésimo nono"
NumberToWords.ordinal(2000); // IllegalArgumentException: An ordinal goes from 1 to 1999.
```

:::

## As regras

- **"e"** entre centenas, dezenas e unidades (`trezentos e quarenta e nove`). Entre duas classes
  (milhar, milhão...) só entra "e" quando a classe seguinte é uma centena inteira ou fica abaixo
  de cem: `mil e duzentos`, `mil e cinquenta`, `um milhão e duzentos mil`, mas
  `mil quatrocentos e nove`. As classes não levam vírgula entre si.
- **Mil** sem "um": `mil`, `mil e um`. Milhão, bilhão, trilhão e quatrilhão são substantivos:
  `um milhão`, `dois milhões`, e na moeda `um milhão de reais` quando o valor fecha em milhões
  (mas `um milhão e quinhentos mil reais`).
- **Feminino** (`feminine`): `uma`, `duas` e as centenas (`duzentas`) nas unidades e no milhar,
  porque mil concorda com o substantivo (`duzentas mil pessoas`); milhão e os maiores são
  masculinos (`dois milhões de pessoas`).
- **14**: `catorze` por padrão; com `alternateFourteen`, `quatorze`. As duas formas estão corretas.
- **Moeda**: `um real`, `dois reais`, `um centavo`, `um real e cinquenta centavos`; zero é
  `zero reais`.
- **Ordinais** de 1 a 1.999, sem hífen: `décimo primeiro`, `tricentésimo vigésimo quarto`,
  `milésimo octogésimo nono`. Nas formas com duas grafias, o pacote usa a primeira da fonte:
  `septuagésimo`, `sexcentésimo`, `septingentésimo`, `noningentésimo`. Acima de 1.999 as fontes
  consultadas não dão regra, e o pacote não escreve.
- Grafia do Brasil, pelo Acordo Ortográfico: `dezesseis`, `dezessete`, `dezenove`, `cinquenta`.

Os casos de
[`number-to-words.json`](https://github.com/capibr/br/blob/main/spec/number-to-words.json) conferem
cada regra, com a fonte de cada uma, e as quatro linguagens (TypeScript, PHP, Python e Java)
precisam dar exatamente essas respostas. Os ordinais também conferem com as regras do CLDR (ICU 74,
`pt`) em todos os números de 1 a 1.999, nos dois gêneros. Nos cardinais, o CLDR põe "e" entre duas
classes olhando para todo o resto do número, e não só para a classe seguinte; este pacote segue a
regra das fontes abaixo, aplicada a cada classe.

## Fontes

Lidas em 23/12/2026.

- Tribunal de Justiça de Minas Gerais,
  ["Uma gota de gramática" nº 51](https://bd.tjmg.jus.br/bitstreams/9ef154bc-d001-4ebd-88ee-2ae1aac1b1bd/download)
  (o "e" entre milhar e centena; ordinais sem hífen).
- Câmara Municipal de Belo Horizonte,
  [Guia de Redação, "Algarismo ou extenso"](https://www.cmbh.mg.gov.br/atividade-legislativa/guia-de-reda%C3%A7%C3%A3o/algarismo-ou-extenso).
- Senado Federal,
  [Manual de Comunicação, "Números"](https://www12.senado.leg.br/manualdecomunicacao/estilos/numeros)
  (apenas mil, nunca "1 mil"; milhão com "de").
- Embrapa,
  [Manual de Produção Editorial, "Número"](https://www.embrapa.br/en/manual-de-producao-editorial/numero)
  (plural da moeda por extenso).
- Dad Squarisi, Correio Braziliense,
  [concordância de milhão e mil](https://blogs.correiobraziliense.com.br/dad/duas-milhoes-de-vagas-naoooooooooo/)
  e [ordinais](https://blogs.correiobraziliense.com.br/dad/qual-o-ordinal-de-200-e-de-500-600-700/).
- Dicio, [catorze ou quatorze](https://www.dicio.com.br/catorze-ou-quatorze/).
