---
description: Instale um pacote Capibr com npm ou composer e valide, formate e gere seu primeiro CPF.
---

# Começar

O Capibr é uma família de bibliotecas pequenas, uma por assunto: `cpf`, `cnpj`, `pix`, `cep` e
assim por diante. Você instala só o que usa. Todas seguem o mesmo desenho, então depois da
primeira as outras ficam óbvias.

::: warning Pré-lançamento
`@capibr/core`, [`cpf`](/bibliotecas/cpf), [`cnpj`](/bibliotecas/cnpj), [`ie`](/bibliotecas/ie),
[`pix`](/bibliotecas/pix), [`cnh`](/bibliotecas/cnh), [`renavam`](/bibliotecas/renavam),
[`placa`](/bibliotecas/placa), [`titulo-eleitor`](/bibliotecas/titulo-eleitor),
[`certidao`](/bibliotecas/certidao), [`pis`](/bibliotecas/pis), [`cns`](/bibliotecas/cns),
[`cartao`](/bibliotecas/cartao), [`cep`](/bibliotecas/cep), [`rg`](/bibliotecas/rg),
[`boleto`](/bibliotecas/boleto), [`pix-copia-e-cola`](/bibliotecas/pix-copia-e-cola),
[`chave-nfe`](/bibliotecas/chave-nfe), [`telefone`](/bibliotecas/telefone),
[`ddd`](/bibliotecas/ddd), [`feriados`](/bibliotecas/feriados),
[`dias-uteis`](/bibliotecas/dias-uteis) e [`extenso`](/bibliotecas/extenso) (e as versões PHP
`capibr/<nome>`) já estão prontos no
[repositório br](https://github.com/capibr/br), com 100% de cobertura e teste de mutação, mas a
primeira versão ainda não foi publicada no npm nem no Packagist. Os comandos abaixo passam a
funcionar quando ela sair. Precisa validar documentos hoje? Use a
[`@safeaccess/identum`](https://capibr.github.io/safeaccess-identum/), que já está publicada e
vai migrar para o Capibr.
:::

## Requisitos

| Linguagem               | Versão mínima | Gerenciador | Formato do pacote                |
| ----------------------- | ------------- | ----------- | -------------------------------- |
| JavaScript / TypeScript | Node.js 22    | npm         | Só ESM, com tipos incluídos      |
| PHP                     | PHP 8.3       | Composer    | PSR-4, namespace `Capibr\<Nome>` |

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

:::

## O resultado de uma validação

`validate()` devolve sempre o mesmo formato, em qualquer pacote e em qualquer linguagem:

| Campo        | Tipo                     | O que é                                                               |
| ------------ | ------------------------ | --------------------------------------------------------------------- |
| `valid`      | `boolean`                | Se o valor passou.                                                    |
| `reason`     | código ou `null`         | Por que não passou, num código estável como `bad_check_digit`.        |
| `normalized` | `string`                 | O valor sem máscara (só dígitos no CPF), válido ou não.               |
| `meta`       | `DocumentMeta` ou `null` | O que dá para saber pelo próprio número, como a região fiscal do CPF. |

Os códigos de motivo não são traduzidos: use-os como chave para as suas mensagens. A lista
completa, e a ordem em que são verificados, está na [página do core](/bibliotecas/core#codigos-de-motivo).

## Os mesmos nomes nas duas linguagens

No TypeScript cada pacote exporta funções soltas e uma classe; no PHP a classe tem atalhos
estáticos com o sufixo `Value` (porque o PHP não deixa um método estático e um de instância
terem o mesmo nome).

| TypeScript          | PHP                         |
| ------------------- | --------------------------- |
| `validate(v)`       | `Cpf::validateValue($v)`    |
| `isValid(v)`        | `Cpf::isValidValue($v)`     |
| `format(v)`         | `Cpf::formatValue($v)`      |
| `strip(v)`          | `Cpf::stripValue($v)`       |
| `generate(f)`       | `Cpf::generate($formatted)` |
| `new Cpf(v)`        | `new Cpf($v)`               |
| `.validateOrFail()` | `->validateOrFail()`        |

## Próximos passos

- Veja tudo o que o pacote de CPF faz em [cpf](/bibliotecas/cpf).
- Confira o que já existe e o que vem por aí no [catálogo](/bibliotecas/).
- Teste no navegador, sem instalar nada, nas [ferramentas online](/ferramentas/).
