---
description: '@capibr/gerador e capibr/gerador: dados de teste coerentes do Brasil (pessoa, empresa, veículo e cartão), com documentos válidos, UF consistente e o mesmo resultado por semente em TypeScript e PHP.'
---

# gerador <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="gerador" />

Dados de teste coerentes do Brasil: pessoa, empresa, veículo e cartão, com documentos que passam
na validação dos próprios pacotes Capibr e que combinam entre si (o título de eleitor, o CEP, o
DDD e a Inscrição Estadual são da mesma UF). Com uma semente, a mesma chamada devolve os mesmos
dados, em TypeScript e em PHP. Funciona offline.

::: danger Dados falsos, só para testes
Tudo o que o gerador devolve é inventado e serve só para testes, exemplos e desenvolvimento. Um
número gerado pode coincidir com o de uma pessoa ou empresa real: não use os dados em cadastros
reais nem para se passar por ninguém.
:::

| Linguagem               | Pacote                                                             | Requisito  | Código-fonte                                                                        |
| ----------------------- | ------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/gerador`](https://www.npmjs.com/package/@capibr/gerador) | Node.js 22 | [packages/js/gerador](https://github.com/capibr/br/tree/main/packages/js/gerador)   |
| PHP                     | [`capibr/gerador`](https://packagist.org/packages/capibr/gerador)  | PHP 8.3    | [packages/php/gerador](https://github.com/capibr/br/tree/main/packages/php/gerador) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use o [gerador online](/ferramentas/#gerador), que roda este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/gerador
```

```sh [composer]
composer require capibr/gerador
```

:::

O gerador depende do [core](/bibliotecas/core) e dos pacotes dos documentos que gera:
[cpf](/bibliotecas/cpf), [cnpj](/bibliotecas/cnpj), [ie](/bibliotecas/ie), [rg](/bibliotecas/rg),
[cnh](/bibliotecas/cnh), [titulo-eleitor](/bibliotecas/titulo-eleitor), [pis](/bibliotecas/pis),
[cns](/bibliotecas/cns), [cep](/bibliotecas/cep), [ddd](/bibliotecas/ddd),
[telefone](/bibliotecas/telefone), [pix](/bibliotecas/pix), [placa](/bibliotecas/placa),
[renavam](/bibliotecas/renavam) e [cartao](/bibliotecas/cartao). Nenhum deles tem dependência de
fora do Capibr.

## API em um relance

| O que                           | TypeScript           | PHP                             | Devolve                                                     |
| ------------------------------- | -------------------- | ------------------------------- | ----------------------------------------------------------- |
| Uma pessoa                      | `pessoa(options)`    | `Gerador::pessoa(...)`          | nome, nascimento, CPF, RG, CNH, título, PIS, CNS e contatos |
| Uma empresa                     | `empresa(options)`   | `Gerador::empresa(...)`         | razão social, nome fantasia, CNPJ, IE, abertura e contatos  |
| Um veículo                      | `veiculo(options)`   | `Gerador::veiculo(...)`         | placa, RENAVAM e ano do modelo                              |
| Um cartão de teste              | `cartao(options)`    | `Gerador::cartao(...)`          | número de uma bandeira e validade                           |
| Vários registros de uma semente | `withSeed(seed, fn)` | `Gerador::withSeed($seed, $fn)` | o que `fn` devolver                                         |

No TypeScript as opções vão num objeto; no PHP, como argumentos nomeados. Os registros do
TypeScript são objetos simples; os do PHP são objetos somente leitura com propriedades públicas e
um `toArray()`, que devolve os mesmos campos, na mesma ordem, do objeto TypeScript.

## Pessoa

`pessoa()` devolve nome, sexo, data de nascimento e idade, CPF, RG, CNH, título de eleitor, PIS,
CNS, UF, CEP, telefone fixo e celular, e-mail e, se você pedir, uma chave PIX montada com os
dados da própria pessoa.

::: code-group

```ts [TypeScript]
import { pessoa } from '@capibr/gerador';

pessoa({ seed: 42, uf: 'MT', pix: 'email', formatted: true, referenceDate: '2026-12-23' });
// {
//   name: 'Rodrigo Teixeira Marques',
//   sex: 'M',
//   birthDate: '1997-07-04',
//   age: 29,
//   cpf: '268.428.731-77',
//   rg: '566048050',
//   cnh: '20175018450',
//   tituloEleitor: '481722521813',  // 18, o código de MT, nas posições 9 e 10
//   pis: '807.92715.81-9',
//   cns: '959 4535 3724 8699',
//   uf: 'MT',
//   cep: '78801-452',               // dentro da faixa de CEP de MT
//   phone: '(65) 4379-0481',        // DDD de MT
//   mobile: '(65) 99176-2416',
//   email: 'rodrigo.marques40@example.com',
//   pix: { type: 'email', key: 'rodrigo.marques40@example.com' },
// }
```

```php [PHP]
use Capibr\Gerador\Gerador;

$pessoa = Gerador::pessoa(uf: 'MT', pix: 'email', seed: 42, formatted: true, referenceDate: '2026-12-23');
$pessoa->name;          // 'Rodrigo Teixeira Marques'
$pessoa->birthDate;     // '1997-07-04'
$pessoa->age;           // 29
$pessoa->cpf;           // '268.428.731-77'
$pessoa->tituloEleitor; // '481722521813'
$pessoa->cep;           // '78801-452'
$pessoa->mobile;        // '(65) 99176-2416'
$pessoa->pix?->key;     // 'rodrigo.marques40@example.com'
$pessoa->toArray();     // os mesmos campos do objeto TypeScript
```

:::

## Empresa

`empresa()` devolve razão social, nome fantasia, CNPJ (numérico ou alfanumérico), Inscrição
Estadual válida para a UF, data de abertura, CEP, telefone fixo e e-mail.

::: code-group

```ts [TypeScript]
import { empresa } from '@capibr/gerador';

empresa({ seed: 42, uf: 'SP', formatted: true, referenceDate: '2026-12-23' });
// {
//   legalName: 'Moreira Comércio de Calçados Ltda EPP',
//   tradeName: 'Calçados Moreira',
//   cnpj: '61.526.842/8731-70',
//   ie: '416326837318',             // IE válida para SP
//   uf: 'SP',
//   openingDate: '2012-02-23',
//   cep: '01181-768',
//   phone: '(19) 2641-0772',
//   email: 'contato@calcados-moreira.example.com',
// }

empresa({ seed: 42, uf: 'SP', alphanumeric: true, referenceDate: '2026-12-23' }).cnpj;
// 'O6I9MVH8VQB791', um CNPJ alfanumérico
```

```php [PHP]
use Capibr\Gerador\Gerador;

$empresa = Gerador::empresa(uf: 'SP', seed: 42, formatted: true, referenceDate: '2026-12-23');
$empresa->legalName; // 'Moreira Comércio de Calçados Ltda EPP'
$empresa->cnpj;      // '61.526.842/8731-70'

Gerador::empresa(uf: 'SP', seed: 42, alphanumeric: true, referenceDate: '2026-12-23')->cnpj;
// 'O6I9MVH8VQB791'
```

:::

## Veículo e cartão

`veiculo()` devolve uma placa (Mercosul ou antiga), um RENAVAM e o ano do modelo. `cartao()`
devolve um número de cartão de uma bandeira e uma validade.

::: code-group

```ts [TypeScript]
import { cartao, veiculo } from '@capibr/gerador';

veiculo({ seed: 42, referenceDate: '2026-12-23' });
// { placa: 'PLW6E52', renavam: '68428731561', modelYear: 2019 }

veiculo({ seed: 42, oldPlate: true, formatted: true, referenceDate: '2026-12-23' }).placa;
// 'PLW-6152', no padrão antigo

cartao({ seed: 42, brand: 'mastercard', formatted: true, referenceDate: '2026-12-23' });
// { number: '5348 6152 6842 8732', brand: 'mastercard', expiry: '03/31' }
```

```php [PHP]
use Capibr\Gerador\Gerador;

Gerador::veiculo(seed: 42, referenceDate: '2026-12-23')->placa; // 'PLW6E52'

Gerador::cartao(brand: 'mastercard', seed: 42, formatted: true, referenceDate: '2026-12-23')->number;
// '5348 6152 6842 8732'
```

:::

::: warning O cartão não paga nada
O número do `cartao()` é de uma bandeira e passa no algoritmo de Luhn, mas nenhum emissor o criou.
Use-o só onde um teste precisa de um número bem formado. Não há nome do titular nem código de
segurança.
:::

## Mesma semente, mesmos dados

Sem `seed`, cada chamada sorteia dados novos. Com `seed`, o resultado não muda entre execuções nem
entre linguagens: a mesma chamada com as mesmas opções devolve o mesmo registro em TypeScript e em
PHP. Como idade, abertura, ano do modelo e validade contam a partir de hoje (UTC), passe também
`referenceDate` para que o registro não mude com o passar dos dias.

Para gerar vários registros a partir de uma semente só, use `withSeed()`:

::: code-group

```ts [TypeScript]
import { empresa, pessoa, withSeed } from '@capibr/gerador';

const [cliente, outroCliente, fornecedor] = withSeed(7, () => [
    pessoa({ referenceDate: '2026-12-23' }),
    pessoa({ referenceDate: '2026-12-23' }),
    empresa({ referenceDate: '2026-12-23' }),
]);
cliente.name; // 'Viviane Machado Rocha'
outroCliente.name; // 'Gabriela Lima Gonçalves'
fornecedor.legalName; // 'Ribeiro Serviços Médicos S.A.'
```

```php [PHP]
use Capibr\Gerador\Gerador;

[$cliente, $outroCliente, $fornecedor] = Gerador::withSeed(7, fn () => [
    Gerador::pessoa(referenceDate: '2026-12-23'),
    Gerador::pessoa(referenceDate: '2026-12-23'),
    Gerador::empresa(referenceDate: '2026-12-23'),
]);
$cliente->name;         // 'Viviane Machado Rocha'
$outroCliente->name;    // 'Gabriela Lima Gonçalves'
$fornecedor->legalName; // 'Ribeiro Serviços Médicos S.A.'
```

:::

Dentro de `withSeed()` todo sorteio dos geradores Capibr segue a sequência da semente, inclusive o
`generate()` dos outros pacotes: `withSeed(1, () => generate())`, com o `generate` do
[cpf](/bibliotecas/cpf), dá sempre `'60599267461'`, nas duas linguagens. No TypeScript isso
funciona trocando `Math.random` enquanto a função roda (ela precisa ser síncrona); no PHP,
trocando a fonte de números de `Capibr\Core\Support\Random`. Nos dois casos a original volta no
fim, mesmo se a função lançar exceção.

A sequência é a Mulberry32, que não é criptográfica: serve para dados de teste, não para segredos.

## O que combina com o quê

- **UF**: o título de eleitor traz o código da UF nas posições 9 e 10; o CEP fica dentro das
  faixas que os Correios atribuem à UF; o fixo e o celular usam um DDD cuja UF é a pedida (o 61 é
  do DF, embora alcance municípios de Goiás); a IE da empresa é válida para a UF.
- **Idade**: `age` é a idade completa em `referenceDate`, e `birthDate` cai num dia qualquer dessa
  faixa (29 de fevereiro incluído).
- **E-mail**: vem do nome, sem acentos, num domínio reservado para documentação e testes
  (`example.com`, `example.net` e `example.org`, RFC 2606), que nunca entrega mensagem a ninguém.
  O da empresa usa um subdomínio de `example.com`.
- **PIX**: com `pix`, a chave sai dos dados da própria pessoa: o CPF sem máscara, o e-mail, o
  celular com `+55` ou uma chave aleatória (EVP).

Cada documento passa no `isValid()` do seu pacote, e os testes conferem isso para centenas de
sementes. O RG tem só o formato de um RG (9 dígitos), porque nenhum estado publica a regra do
dígito verificador; o CEP está na faixa da UF, mas não é conferido no cadastro de logradouros.

## Opções

Todas são opcionais.

| Opção           | Geradores           | Padrão       | O que faz                                                                                    |
| --------------- | ------------------- | ------------ | -------------------------------------------------------------------------------------------- |
| `seed`          | todos               | sorteio novo | Inteiro de -(2^53 - 1) a 2^53 - 1: mesma semente, mesmos dados, em TS e PHP                  |
| `formatted`     | todos               | `false`      | Documentos com máscara saem mascarados (CPF, CNPJ, PIS, CNS, CEP, telefones, placa e cartão) |
| `referenceDate` | todos               | hoje (UTC)   | Dia (`YYYY-MM-DD`, de 1900 em diante) de onde contam idade, abertura, ano e validade         |
| `uf`            | `pessoa`, `empresa` | sorteada     | Sigla da UF, maiúsculas ou minúsculas                                                        |
| `sex`           | `pessoa`            | sorteado     | `'F'` ou `'M'`                                                                               |
| `minAge`        | `pessoa`            | `18`         | Idade mínima, de 18 a 100                                                                    |
| `maxAge`        | `pessoa`            | `80`         | Idade máxima, de 18 a 100 e não menor que `minAge`                                           |
| `pix`           | `pessoa`            | sem chave    | `'cpf'`, `'email'`, `'phone'` ou `'evp'`                                                     |
| `alphanumeric`  | `empresa`           | `false`      | CNPJ alfanumérico                                                                            |
| `oldPlate`      | `veiculo`           | `false`      | Placa no padrão antigo (ABC1234) em vez do Mercosul (ABC1D23)                                |
| `brand`         | `cartao`            | `'visa'`     | `'visa'`, `'mastercard'`, `'amex'`, `'elo'` ou `'hipercard'`                                 |

Uma UF que não existe lança `ValidationException` com o motivo `unknown_uf`. As outras opções fora
do intervalo lançam `RangeError` no TypeScript e `InvalidArgumentException` no PHP.

O RG, a CNH, o título de eleitor, o RENAVAM e a IE não têm máscara oficial e saem sempre só com
dígitos. A data de nascimento e a de abertura saem sempre em `YYYY-MM-DD`; a validade do cartão, em
`MM/AA`. O ano do modelo vai de 20 anos antes do ano de referência até o ano seguinte; a abertura
da empresa, de 30 dias a uns 40 anos antes da data de referência; a validade do cartão, de 1 a 8
anos depois.

Os casos de [`gerador.json`](https://github.com/capibr/br/blob/main/spec/gerador.json) fixam as
listas, os primeiros números da sequência, 110 registros gerados com semente, as sequências de
`withSeed()` e as opções recusadas, e as duas linguagens precisam dar exatamente essas respostas,
byte a byte.

## Fontes

- **Nomes e listas**: os nomes, sobrenomes, ramos de atividade e terminações da razão social vêm
  de listas curtas escritas para este pacote, com nomes comuns no Brasil separados por sexo. São
  ilustrativos: não são estatística, não seguem a frequência real dos nomes e não vêm de nenhuma
  base de terceiros. Os veículos não têm marca nem modelo.
- **Documentos**: todos os números (CPF, CNPJ, IE, RG, CNH, título de eleitor, PIS, CNS, CEP,
  telefones, chave PIX, placa, RENAVAM e cartão) saem do `generate()` dos pacotes Capibr de cada
  documento e passam no validador do próprio pacote. As regras e as fontes oficiais de cada um
  estão na página do pacote.
- **Faixas de CEP por UF**: as faixas que os Correios atribuem a cada estado (os cinco primeiros
  dígitos), em `src/tables.ts`.
- **Código da UF no título de eleitor**: Resolução TSE nº 23.659/2021, art. 36 (01 SP a 27 TO; o
  28, ZZ, é do eleitor no exterior e não é usado aqui).
- **Domínios de e-mail**: RFC 2606, seção 3 (`example.com`, `example.net`, `example.org`).
