---
description: '@capibr/extenso e capibr/extenso: números, valores em reais e ordinais por extenso em português do Brasil, com as regras do "e", o feminino e o "de reais" dos milhões, em TypeScript e PHP.'
---

# extenso <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="extenso" />

Números, valores em reais e ordinais por extenso em português do Brasil: cardinais até 999
quatrilhões, com as regras do "e", o feminino e o "de reais" dos milhões, como num cheque, num
contrato ou numa nota promissória. O pacote não tem dependências, nem mesmo o `core`.

| Linguagem               | Pacote                                                             | Requisito  | Código-fonte                                                                        |
| ----------------------- | ------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/extenso`](https://www.npmjs.com/package/@capibr/extenso) | Node.js 22 | [packages/js/extenso](https://github.com/capibr/br/tree/main/packages/js/extenso)   |
| PHP                     | [`capibr/extenso`](https://packagist.org/packages/capibr/extenso)  | PHP 8.3    | [packages/php/extenso](https://github.com/capibr/br/tree/main/packages/php/extenso) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use o [conversor online](/ferramentas/#extenso), que roda este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/extenso
```

```sh [composer]
composer require capibr/extenso
```

:::

## API em um relance

| O que              | TypeScript                | PHP                                             | Devolve                                                        |
| ------------------ | ------------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| Número por extenso | `numero(value, options)`  | `Extenso::numero($value, $feminino, $quatorze)` | um inteiro por extenso, de zero a 999 quatrilhões (18 dígitos) |
| Valor em reais     | `moeda(value, options)`   | `Extenso::moeda($value, $quatorze)`             | um valor em reais por extenso                                  |
| Ordinal            | `ordinal(value, options)` | `Extenso::ordinal($value, $feminino)`           | um ordinal por extenso, de 1 a 1.999                           |

`value` aceita número inteiro (no TypeScript, `number` seguro ou `bigint`) ou um texto só com
dígitos ASCII e um sinal de menos opcional (`'-0012'`). As opções são `feminino` (em `numero()` e
`ordinal()`) e `quatorze` (em `numero()` e `moeda()`); no TypeScript vêm num objeto e no PHP são
argumentos, que dá para passar pelo nome. Valor fora do formato ou do intervalo lança
`RangeError` no TypeScript e `InvalidArgumentException` no PHP; tipo errado lança `TypeError`.

## Números

::: code-group

```ts [TypeScript]
import { numero } from '@capibr/extenso';

numero(1200); // 'mil e duzentos'
numero(1409); // 'mil quatrocentos e nove'
numero(672049); // 'seiscentos e setenta e dois mil e quarenta e nove'
numero(2_000_000); // 'dois milhões'
numero(1200000); // 'um milhão e duzentos mil'
numero(200_000, { feminino: true }); // 'duzentas mil'
numero(14); // 'catorze'
numero(14, { quatorze: true }); // 'quatorze'
numero(-5); // 'menos cinco'
numero(123456789n); // 'cento e vinte e três milhões quatrocentos e cinquenta e seis mil setecentos e oitenta e nove'
numero('999999999999999999'); // o maior: 'novecentos e noventa e nove quatrilhões ...'
```

```php [PHP]
use Capibr\Extenso\Extenso;

Extenso::numero(1200);                      // 'mil e duzentos'
Extenso::numero(200000, feminino: true);    // 'duzentas mil'
Extenso::numero(14, quatorze: true);        // 'quatorze'
Extenso::numero('999999999999999999');      // 'novecentos e noventa e nove quatrilhões ...'
```

:::

## Valores em reais

Em `moeda()`, um número inteiro é um valor em **centavos**, para fugir dos erros de ponto
flutuante (`moeda(150)` é R$ 1,50). Um texto é um valor em **reais** com até duas casas decimais
depois de ponto ou vírgula (`'1.50'`, `'1,5'`), sem separador de milhar e sem `R$`.

::: code-group

```ts [TypeScript]
import { moeda } from '@capibr/extenso';

moeda(150); // 'um real e cinquenta centavos' (um número é um valor em centavos)
moeda(100); // 'um real'
moeda(1); // 'um centavo'
moeda(0); // 'zero reais'
moeda('1458,46'); // 'mil quatrocentos e cinquenta e oito reais e quarenta e seis centavos'
moeda('1000000'); // 'um milhão de reais' (um texto é um valor em reais)
moeda('1500000'); // 'um milhão e quinhentos mil reais'
moeda('1000000,01'); // 'um milhão de reais e um centavo'
moeda(-1450); // 'menos catorze reais e cinquenta centavos'
moeda('1.234'); // RangeError: três casas decimais (ponto de milhar não é aceito)
```

```php [PHP]
use Capibr\Extenso\Extenso;

Extenso::moeda(150);       // 'um real e cinquenta centavos'
Extenso::moeda('1000000'); // 'um milhão de reais'
Extenso::moeda('1.234');   // InvalidArgumentException
```

:::

## Ordinais

`ordinal()` escreve de 1 a 1.999, sem hífen.

::: code-group

```ts [TypeScript]
import { ordinal } from '@capibr/extenso';

ordinal(21); // 'vigésimo primeiro'
ordinal(21, { feminino: true }); // 'vigésima primeira'
ordinal(324); // 'tricentésimo vigésimo quarto'
ordinal(1089); // 'milésimo octogésimo nono'
ordinal(2000); // RangeError: An ordinal goes from 1 to 1999.
```

```php [PHP]
use Capibr\Extenso\Extenso;

Extenso::ordinal(21, feminino: true); // 'vigésima primeira'
Extenso::ordinal(2000);               // InvalidArgumentException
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
- **Feminino** (`feminino`): `uma`, `duas` e as centenas (`duzentas`) nas unidades e no milhar,
  porque mil concorda com o substantivo (`duzentas mil pessoas`); milhão e os maiores são
  masculinos (`dois milhões de pessoas`).
- **14**: `catorze` por padrão; com `quatorze`, `quatorze`. As duas formas estão corretas.
- **Moeda**: `um real`, `dois reais`, `um centavo`, `um real e cinquenta centavos`; zero é
  `zero reais`.
- **Ordinais** de 1 a 1.999, sem hífen: `décimo primeiro`, `tricentésimo vigésimo quarto`,
  `milésimo octogésimo nono`. Nas formas com duas grafias, o pacote usa a primeira da fonte:
  `septuagésimo`, `sexcentésimo`, `septingentésimo`, `noningentésimo`. Acima de 1.999 as fontes
  consultadas não dão regra, e o pacote não escreve.
- Grafia do Brasil, pelo Acordo Ortográfico: `dezesseis`, `dezessete`, `dezenove`, `cinquenta`.

Os casos de [`extenso.json`](https://github.com/capibr/br/blob/main/spec/extenso.json) conferem
cada regra, com a fonte de cada uma, e as duas linguagens precisam dar exatamente essas respostas.
Os ordinais também conferem com as regras do CLDR (ICU 74, `pt`) em todos os números de 1 a
1.999, nos dois gêneros. Nos cardinais, o CLDR põe "e" entre duas classes olhando para todo o
resto do número, e não só para a classe seguinte; este pacote segue a regra das fontes abaixo,
aplicada a cada classe.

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
