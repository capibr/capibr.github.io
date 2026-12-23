---
description: '@capibr/faker e capibr/faker-provider: documentos brasileiros válidos no Faker, em JavaScript e PHP, reproduzíveis pela semente do próprio Faker.'
---

# faker <Badge type="warning" text="Pré-lançamento" />

Plugin do Faker com documentos brasileiros que passam na validação dos pacotes Capibr: CPF, CNPJ
(numérico e alfanumérico), Inscrição Estadual, CNH, RENAVAM, placa, PIS, CNS, título de eleitor,
CEP, telefone, boleto, chave Pix, chave de acesso da NF-e e agência e conta, além de pessoa,
empresa e veículo coerentes, do [`fake-data`](/bibliotecas/fake-data). Os valores saem do gerador do
próprio Faker, então a semente do Faker os torna reproduzíveis. Funciona offline.

| Linguagem               | Pacote                                                                          | Requisito                         | Código-fonte                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/faker`](https://www.npmjs.com/package/@capibr/faker)                  | Node.js 22 e `@faker-js/faker` 10 | [packages/js/faker](https://github.com/capibr/br/tree/main/packages/js/faker)                     |
| PHP                     | [`capibr/faker-provider`](https://packagist.org/packages/capibr/faker-provider) | PHP 8.3 e `fakerphp/faker` 1.24   | [packages/php/faker-provider](https://github.com/capibr/br/tree/main/packages/php/faker-provider) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Python e
Java não têm este pacote: neles, use o [`fake-data`](/bibliotecas/fake-data), que tem semente
própria.

::: warning Só para testes
Os dados são fictícios e servem só para testes, exemplos e desenvolvimento. Um número gerado pode
coincidir com o de uma pessoa ou empresa real: não use os dados para se passar por ninguém nem em
cadastros reais.
:::

## Instalação

::: code-group

```sh [npm]
npm install --save-dev @faker-js/faker @capibr/faker
```

```sh [composer]
composer require --dev fakerphp/faker capibr/faker-provider
```

:::

No JavaScript, o `@faker-js/faker` é uma _peer dependency_: instale os dois juntos. Os pacotes dos
documentos (`@capibr/cpf`, `capibr/cpf` e os demais) vêm como dependências.

## Uso

::: code-group

```ts [TypeScript]
import { faker } from '@faker-js/faker';
import { capibr } from '@capibr/faker';

const br = capibr(faker);

faker.seed(42);
br.cpf({ formatted: true }); // '397.511.086-40'
br.cnpj({ formatted: true }); // '70.982.113/5426-00'
br.cnpj({ alphanumeric: true }); // '5ADGS7IL1L6242', um CNPJ alfanumérico
br.ie({ uf: 'MT' }); // '35519798590', uma IE válida para MT
br.licensePlate(); // 'FBI3H83'
br.phone({ type: 'landline', ddd: 65, formatted: true }); // '(65) 3518-0971'

faker.seed(42);
br.cpf({ formatted: true }); // '397.511.086-40' de novo
```

```php [PHP]
use Capibr\FakerProvider\CapibrProvider;
use Faker\Factory;

$faker = Factory::create('pt_BR');
$faker->addProvider(new CapibrProvider($faker));

$faker->seed(42);
$faker->cpf(formatted: true);                      // '276.465.040-09'
$faker->cnpj(formatted: true);                     // '38.404.125/5769-65'
$faker->licensePlate();                         // 'OXB9F19'
$faker->phone('landline', 65, formatted: true); // '(65) 5920-5934'

$faker->seed(42);
$faker->cpf(formatted: true);                      // '276.465.040-09' de novo
```

:::

Os valores dos exemplos são os do `@faker-js/faker` 10 e do `fakerphp/faker` 1.24; outra versão
do Faker pode dar outros, e cada linguagem segue o gerador do seu Faker, então os valores diferem
entre elas.

No PHP, os métodos funcionam com os modificadores do Faker (`$faker->unique()->cpf()`,
`$faker->optional()->cnh()`) e aceitam as opções por posição ou por nome. Adicionado depois dos
providers do locale `pt_BR`, o `cpf()` e o `cnpj()` deste pacote tomam o lugar dos do Faker: saem
sem máscara por padrão, como em todos os pacotes Capibr, e passam no validador do Capibr.

No JavaScript, para ter os métodos na própria instância, use uma subclasse do Faker:

```ts
import { Faker, base, en, pt_BR } from '@faker-js/faker';
import { capibr } from '@capibr/faker';

class BrFaker extends Faker {
    readonly br = capibr(this);
}

export const faker = new BrFaker({ locale: [pt_BR, en, base] });

faker.seed(1);
faker.br.person({ uf: 'SP' });
```

## Métodos

| Método            | Opções                                                                  | Devolve                                                   |
| ----------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| `cpf()`           | `formatted`                                                             | CPF                                                       |
| `cnpj()`          | `formatted`, `alphanumeric`                                             | CNPJ                                                      |
| `ie()`            | `uf` (sigla, qualquer caixa, ou código do IBGE; sorteada entre as 27)   | Inscrição Estadual, só dígitos                            |
| `cnh()`           |                                                                         | Número de registro da CNH, 11 dígitos                     |
| `renavam()`       |                                                                         | RENAVAM, 11 dígitos                                       |
| `licensePlate()`  | `formatted`, `old` (padrão antigo em vez do Mercosul)                   | Placa                                                     |
| `pis()`           | `formatted`                                                             | PIS/PASEP/NIT                                             |
| `cns()`           | `formatted`                                                             | CNS (cartão do SUS)                                       |
| `tituloEleitor()` |                                                                         | Título de eleitor, 12 dígitos                             |
| `cep()`           | `formatted`                                                             | CEP                                                       |
| `phone()`         | `type` (`'mobile'` por padrão), `ddd`, `formatted`                      | Telefone do tipo pedido                                   |
| `boleto()`        | `type` (`'bank'` ou `'collection'`), `formatted`                        | Linha digitável                                           |
| `pixKey()`        | `type` (`'cpf'`, `'cnpj'`, `'email'`, `'phone'` ou `'evp'`, o padrão)   | Chave Pix                                                 |
| `chaveNfe()`      | `model` (`'55'` por padrão), `formatted`, `alphanumeric`                | Chave de acesso de 44 posições                            |
| `bankAccount()`   | `bank` (código COMPE; sorteado entre os suportados), `formatted`        | `{ bank, branch, account }`, com os dígitos verificadores |
| `person()`        | as do `person()` do [`fake-data`](/bibliotecas/fake-data), menos `seed` | Pessoa com documentos coerentes entre si e com a UF       |
| `company()`       | as do `company()` do `fake-data`, menos `seed`                          | Empresa com CNPJ, IE da UF, CEP e telefone                |
| `vehicle()`       | as do `vehicle()` do `fake-data`, menos `seed`                          | `{ licensePlate, renavam, modelYear }`                    |

Todas as opções são opcionais, e `formatted` é `false` por padrão. No TypeScript elas vão num
objeto; no PHP, por posição ou por nome. Cada método usa o `generate()` do pacote do documento, e
os erros também são os dele: uma UF que não existe em `ie()` lança `InvalidStateRuleException`, um
banco sem regra em `bankAccount()` lança `RangeError` no TypeScript e
`InvalidArgumentException` no PHP.

Em `person()`, `company()` e `vehicle()`, as idades e as datas contam a partir de `referenceDate`
ou, sem ela, do dia de referência do Faker no JavaScript (`faker.setDefaultRefDate()`) e de hoje
(UTC) no PHP. Para dados que não mudam com o passar dos dias, fixe a data junto com a semente.

## Semente

Durante cada chamada, a fonte de números dos pacotes Capibr passa a ser o gerador da própria
instância do Faker e, no fim, volta a ser a que era, mesmo se a chamada lançar exceção. Assim a
semente do Faker torna reproduzíveis tanto os valores do Faker quanto os daqui, na ordem em que as
chamadas acontecem, e cada instância usa o próprio gerador.

Para usar o gerador do Faker com outro pacote Capibr (`rg`, `payment-card`, `certidao`), use
`withFaker()`:

::: code-group

```ts [TypeScript]
import { withFaker } from '@capibr/faker';
import { generate as rg } from '@capibr/rg';

faker.seed(3);
withFaker(faker, () => rg()); // '572588120', sempre o mesmo RG para a semente 3
```

```php [PHP]
use Capibr\Rg\Rg;

$faker->seed(3);
$faker->withFaker(fn () => Rg::generate()); // '687700051', sempre o mesmo RG para a semente 3
```

:::

A função precisa ser síncrona, porque a troca termina quando ela retorna. O gerador do Faker não é
criptográfico: serve para dados de teste, não para segredos. A semente do Faker também não é a
semente do [`fake-data`](/bibliotecas/fake-data): `person({ seed: 42 })` do `fake-data` dá o mesmo
resultado nas quatro linguagens, enquanto aqui cada linguagem segue o gerador do seu Faker.
