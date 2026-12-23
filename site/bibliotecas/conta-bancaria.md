---
description: '@capibr/conta-bancaria, capibr/conta-bancaria, capibr-conta-bancaria e io.github.capibr:capibr-conta-bancaria: validação, formatação e geração de agência e conta com dígito verificador do Banco do Brasil, Santander, Bradesco e Itaú, pelas regras que os próprios bancos publicam, em TypeScript, PHP, Python e Java.'
---

# conta-bancaria <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="conta-bancaria" />

Validação, formatação e geração de agência e conta corrente com dígito verificador, pelas regras
que os próprios bancos publicam: Banco do Brasil (001), Santander (033), Bradesco (237) e Itaú
(341). Um banco fora dessa lista nunca é dado como válido: a validação responde
`unsupported_bank`. Funciona offline.

| Linguagem               | Pacote                                                                                                                   | Requisito   | Código-fonte                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/conta-bancaria`](https://www.npmjs.com/package/@capibr/conta-bancaria)                                         | Node.js 22  | [packages/js/conta-bancaria](https://github.com/capibr/br/tree/main/packages/js/conta-bancaria)         |
| PHP                     | [`capibr/conta-bancaria`](https://packagist.org/packages/capibr/conta-bancaria)                                          | PHP 8.3     | [packages/php/conta-bancaria](https://github.com/capibr/br/tree/main/packages/php/conta-bancaria)       |
| Python                  | [`capibr-conta-bancaria`](https://pypi.org/project/capibr-conta-bancaria/)                                               | Python 3.10 | [packages/python/conta-bancaria](https://github.com/capibr/br/tree/main/packages/python/conta-bancaria) |
| Java                    | [`io.github.capibr:capibr-conta-bancaria`](https://central.sonatype.com/artifact/io.github.capibr/capibr-conta-bancaria) | Java 17     | [packages/java/conta-bancaria](https://github.com/capibr/br/tree/main/packages/java/conta-bancaria)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#conta-bancaria), que rodam este mesmo código.

::: info Validar não é consultar
A validação confere a forma e os dígitos verificadores, não se a conta existe, está aberta ou
pertence a alguém. Para isso só o próprio banco responde.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/conta-bancaria
```

```sh [composer]
composer require capibr/conta-bancaria
```

```sh [pip]
pip install capibr-conta-bancaria
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-conta-bancaria</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-conta-bancaria:0.1.0")
```

:::

## API em um relance

| O que                    | TypeScript                       | PHP                                           | Python                                          | Java                                           | Devolve                                                |
| ------------------------ | -------------------------------- | --------------------------------------------- | ----------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ |
| Validar com detalhes     | `validate(bank, agencia, conta)` | `ContaBancaria::validate($bank, $ag, $conta)` | `conta_bancaria.validate(bank, agencia, conta)` | `ContaBancaria.validate(bank, agencia, conta)` | `valid`, `reason`, `field`, `bank`, `agencia`, `conta` |
| Validar com sim ou não   | `isValid(bank, agencia, conta)`  | `ContaBancaria::isValid($bank, $ag, $conta)`  | `conta_bancaria.is_valid(bank, agencia, conta)` | `ContaBancaria.isValid(bank, agencia, conta)`  | `boolean`                                              |
| Aplicar a máscara        | `format(bank, agencia, conta)`   | `ContaBancaria::format($bank, $ag, $conta)`   | `conta_bancaria.format(bank, agencia, conta)`   | `ContaBancaria.format(bank, agencia, conta)`   | `{ agencia, conta }` no leiaute do banco               |
| Tirar a máscara          | `strip(value)`                   | `ContaBancaria::strip($value)`                | `conta_bancaria.strip(value)`                   | `ContaBancaria.strip(value)`                   | sem espaços, pontos e hífens, letras em maiúscula      |
| Gerar agência e conta    | `generate(bank, formatted?)`     | `ContaBancaria::generate($bank, $formatted)`  | `conta_bancaria.generate(bank, formatted=)`     | `ContaBancaria.generate(bank, formatted)`      | `{ agencia, conta }` válidas, para testes              |
| Os bancos conferidos     | `supportedBanks()`               | `ContaBancaria::supportedBanks()`             | `conta_bancaria.supported_banks()`              | `ContaBancaria.supportedBanks()`               | `['001', '033', '237', '341']`                         |
| Saber se confere o banco | `isSupported(bank)`              | `ContaBancaria::isSupported($bank)`           | `conta_bancaria.is_supported(bank)`             | `ContaBancaria.isSupported(bank)`              | `boolean`                                              |

`bank` é o código COMPE, como número (`1`) ou texto (`'001'`, `' 341 '`). Este pacote não segue a
classe base do [core](/bibliotecas/core): agência e conta são duas entradas, e o resultado diz em
`field` a qual delas o motivo se refere. No PHP e no Java os métodos são estáticos da
classe `ContaBancaria`, sem o sufixo `Value`; no Python são funções do módulo
`capibr.conta_bancaria`.

## Validar

`validate()` confere o banco, depois a agência e por último a conta, cada uma pelo formato, pelo
tamanho e pelo dígito verificador. A entrada pode vir com ou sem hífen, e a conta pode vir sem os
zeros à esquerda.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/conta-bancaria';

isValid('001', '1234-3', '12345678-9'); // true
isValid(341, '0057', '72192-0'); // true, o Itaú calcula o dígito sobre agência e conta
isValid('237', '9999-6', '0000006-P'); // true, no Bradesco o resto 1 vale 0 ou P

validate('001', '1234-3', '12345678-9');
// {
//   valid: true,
//   reason: null,
//   field: null,
//   bank: '001',
//   agencia: '12343',
//   conta: '123456789'
// }

validate('033', '2001', '01038237-8');
// { valid: false, reason: 'bad_check_digit', field: 'conta', bank: '033',
//   agencia: '2001', conta: '010382378' }

validate('104', '1234', '00100005123-0').reason; // 'unsupported_bank'
```

```php [PHP]
use Capibr\ContaBancaria\ContaBancaria;

ContaBancaria::isValid('001', '1234-3', '12345678-9'); // true
ContaBancaria::isValid(341, '0057', '72192-0');        // true, o Itaú calcula o dígito sobre agência e conta
ContaBancaria::isValid('237', '9999-6', '0000006-P');  // true, no Bradesco o resto 1 vale 0 ou P

$result = ContaBancaria::validate('033', '2001', '01038237-8');
$result->valid;   // false
$result->reason;  // 'bad_check_digit'
$result->field;   // 'conta'
$result->conta;   // '010382378'

ContaBancaria::validate('104', '1234', '00100005123-0')->reason; // 'unsupported_bank'
```

```python [Python]
from capibr import conta_bancaria

conta_bancaria.is_valid("001", "1234-3", "12345678-9")  # True
conta_bancaria.is_valid(341, "0057", "72192-0")         # True (no Itaú, sobre agência e conta)
conta_bancaria.is_valid("237", "9999-6", "0000006-P")   # True (no Bradesco, resto 1 vale 0 ou P)

ok = conta_bancaria.validate("001", "1234-3", "12345678-9")
ok.valid    # True
ok.bank     # '001'
ok.agencia  # '12343'
ok.conta    # '123456789'

bad = conta_bancaria.validate("033", "2001", "01038237-8")
bad.valid   # False
bad.reason  # 'bad_check_digit'
bad.field   # 'conta'

conta_bancaria.validate("104", "1234", "00100005123-0").reason  # 'unsupported_bank'
```

```java [Java]
import io.github.capibr.contabancaria.ContaBancaria;

ContaBancaria.isValid("001", "1234-3", "12345678-9"); // true
ContaBancaria.isValid(341, "0057", "72192-0");        // true (no Itaú, sobre agência e conta)
ContaBancaria.isValid("237", "9999-6", "0000006-P");  // true (no Bradesco, resto 1 vale 0 ou P)

var ok = ContaBancaria.validate("001", "1234-3", "12345678-9");
ok.valid();   // true
ok.bank();    // "001"
ok.agencia(); // "12343"
ok.conta();   // "123456789"

var bad = ContaBancaria.validate("033", "2001", "01038237-8");
bad.valid();  // false
bad.reason(); // ContaBancariaReason.BAD_CHECK_DIGIT (code() é "bad_check_digit")
bad.field();  // ContaBancariaField.CONTA (code() é "conta")

ContaBancaria.validate("104", "1234", "00100005123-0").reason(); // ContaBancariaReason.UNSUPPORTED_BANK
```

:::

No PHP e no Python, `reason` e `field` são textos (ou `null`/`None`), com os mesmos valores do
TypeScript. No Java são os enums `ContaBancariaReason` e `ContaBancariaField`, cujo `code()` dá o
mesmo texto.

### Motivos de uma agência ou conta inválida

Os motivos são verificados nesta ordem, e o primeiro que aparece é o devolvido.

| Banco, agência e conta               | `reason`           | `field`   | Por quê                                                  |
| ------------------------------------ | ------------------ | --------- | -------------------------------------------------------- |
| `'104'`, `'1234'`, `'00100005123-0'` | `unsupported_bank` | `bank`    | A Caixa não está na lista: nunca é dada como válida.     |
| `'abc'`, `'1234'`, `'1'`             | `unsupported_bank` | `bank`    | O código não tem a forma de um (`bank` volta `null`).    |
| `'001'`, `'1234/5'`, `'1'`           | `invalid_format`   | `agencia` | A barra não cabe numa agência.                           |
| `'341'`, `'57'`, `'72192-0'`         | `wrong_length`     | `agencia` | A agência tem 4 dígitos.                                 |
| `'001'`, `'1234-4'`, `'12345678-9'`  | `bad_check_digit`  | `agencia` | O dígito da agência 1234 no Banco do Brasil é 3.         |
| `'033'`, `'2001'`, `'01038237-8'`    | `bad_check_digit`  | `conta`   | O dígito certo é 7, o do exemplo do manual do Santander. |

Esses casos, e os outros dos quatro bancos, estão em
[`conta-bancaria.json`](https://github.com/capibr/br/blob/main/spec/conta-bancaria.json), com o
resultado de `validate()` e de `format()` de cada um, e as quatro linguagens (TypeScript, PHP,
Python e Java) precisam dar exatamente essas respostas.

## Os quatro bancos

| Banco               | Agência        | Conta                    | Letra no dígito | Como o dígito é calculado                                            |
| ------------------- | -------------- | ------------------------ | --------------- | -------------------------------------------------------------------- |
| 001 Banco do Brasil | 4 dígitos + DV | até 8 dígitos + DV       | `X`             | Módulo 11 com pesos de 9 a 2, na agência e na conta, cada uma por si |
| 033 Santander       | 4 dígitos      | até 8 dígitos + DV       | não             | Agência, `00` e conta com os pesos 9,7,3,1,0,0,9,7,1,3,1,9,7,3       |
| 237 Bradesco        | 4 dígitos + DV | até 7 dígitos + DV       | `P`             | Módulo 11 com pesos de 2 a 7; o resto 1 aceita `0` ou `P`            |
| 341 Itaú            | 4 dígitos      | até 5 dígitos + DV (DAC) | não             | Módulo 10 sobre agência e conta juntas, com pesos 2 e 1              |

No Santander e no Itaú o dígito da conta depende da agência: a mesma conta numa agência diferente
tem outro dígito. A letra do dígito pode vir em minúscula (`'0006-x'`), e `strip()` a põe em
maiúscula.

A Caixa (104) e os outros bancos ficaram de fora porque não encontramos a regra do dígito num
documento do próprio banco. Um código fora da lista não lança exceção na validação: devolve
`unsupported_bank`, para que um banco sem regra nunca passe por válido.

::: code-group

```ts [TypeScript]
import { isSupported, supportedBanks } from '@capibr/conta-bancaria';

supportedBanks(); // ['001', '033', '237', '341']
isSupported(1); // true
isSupported(' 341 '); // true
isSupported('104'); // false
```

```php [PHP]
use Capibr\ContaBancaria\ContaBancaria;

ContaBancaria::supportedBanks();     // ['001', '033', '237', '341']
ContaBancaria::isSupported(1);       // true
ContaBancaria::isSupported(' 341 '); // true
ContaBancaria::isSupported('104');   // false
```

```python [Python]
from capibr import conta_bancaria

conta_bancaria.supported_banks()     # ['001', '033', '237', '341']
conta_bancaria.is_supported(1)       # True
conta_bancaria.is_supported(" 341 ") # True
conta_bancaria.is_supported("104")   # False
```

```java [Java]
import io.github.capibr.contabancaria.ContaBancaria;

ContaBancaria.supportedBanks();     // [001, 033, 237, 341]
ContaBancaria.isSupported(1);       // true
ContaBancaria.isSupported(" 341 "); // true
ContaBancaria.isSupported("104");   // false
```

:::

## Formatar e tirar a máscara

`format()` devolve a agência e a conta no leiaute do banco: o número com zeros à esquerda até o
tamanho do banco e o dígito depois de um hífen. Ele não confere os dígitos; um campo que não dá
para ler, ou os dois campos de um banco fora da lista, voltam como `strip()` os deixa.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/conta-bancaria';

format('001', '1234-3', '12345-5'); // { agencia: '1234-3', conta: '00012345-5' }
format('341', '0057', '721920'); // { agencia: '0057', conta: '72192-0' }
format('104', '1234', '12345-6'); // { agencia: '1234', conta: '123456' }

strip(' 1234-x '); // '1234X'
```

```php [PHP]
use Capibr\ContaBancaria\ContaBancaria;

$formatted = ContaBancaria::format('001', '1234-3', '12345-5');
$formatted->agencia; // '1234-3'
$formatted->conta;   // '00012345-5'

ContaBancaria::strip(' 1234-x '); // '1234X'
```

```python [Python]
from capibr import conta_bancaria

conta_bancaria.format("001", "1234-3", "12345-5")  # AgenciaConta(agencia='1234-3', conta='00012345-5')
conta_bancaria.format("341", "0057", "721920")     # AgenciaConta(agencia='0057', conta='72192-0')
conta_bancaria.format("104", "1234", "12345-6")    # AgenciaConta(agencia='1234', conta='123456')

conta_bancaria.strip(" 1234-x ")  # '1234X'
```

```java [Java]
import io.github.capibr.contabancaria.ContaBancaria;

ContaBancaria.format("001", "1234-3", "12345-5"); // AgenciaConta[agencia=1234-3, conta=00012345-5]
ContaBancaria.format("341", "0057", "721920");    // AgenciaConta[agencia=0057, conta=72192-0]
ContaBancaria.format("104", "1234", "12345-6");   // AgenciaConta[agencia=1234, conta=123456]

ContaBancaria.strip(" 1234-x "); // "1234X"
```

:::

## Gerar agência e conta para teste

`generate()` cria uma agência e uma conta que passam na validação do banco. Com `true`, vêm no
leiaute de `format()`. Um banco fora da lista lança `RangeError` no TypeScript,
`InvalidArgumentException` no PHP, `ValueError` no Python e `IllegalArgumentException` no Java. No
Bradesco, um dígito que pode ser `0` ou `P` sai como `0`.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/conta-bancaria';

generate('341'); // por exemplo { agencia: '1447', conta: '186568' }
generate('001', true); // por exemplo { agencia: '9689-X', conta: '39060081-4' }
generate('104'); // RangeError: conta-bancaria: unsupported bank "104"
```

```php [PHP]
use Capibr\ContaBancaria\ContaBancaria;

$conta = ContaBancaria::generate('001', true);
$conta->agencia; // por exemplo '7703-8'
$conta->conta;   // por exemplo '32775785-X'

ContaBancaria::generate('104'); // InvalidArgumentException
```

```python [Python]
from capibr import conta_bancaria

conta_bancaria.generate("341")                  # por exemplo AgenciaConta(agencia='1447', conta='186568')
conta_bancaria.generate("001", formatted=True)  # por exemplo AgenciaConta(agencia='9689-X', conta='39060081-4')
conta_bancaria.generate("104")                  # ValueError: conta-bancaria: unsupported bank '104'
```

```java [Java]
import io.github.capibr.contabancaria.ContaBancaria;

ContaBancaria.generate("341");       // por exemplo AgenciaConta[agencia=1447, conta=186568]
ContaBancaria.generate("001", true); // por exemplo AgenciaConta[agencia=9689-X, conta=39060081-4]
ContaBancaria.generate("104");       // IllegalArgumentException: conta-bancaria: unsupported bank "104"
```

:::

::: warning Só para testes
Os números gerados passam na conta do dígito, mas são aleatórios e podem coincidir com uma conta
real. Use-os em testes e dados de exemplo, nunca para indicar uma conta para pagamento.
:::

## Fontes

Só entram bancos cuja regra está escrita num documento do próprio banco.

- **Banco do Brasil**: _Especificações Técnicas para Confecção de Bloqueto de Cobrança do Banco
  do Brasil_, versão 1, 30/05/2007, Anexo 9 (módulo 11, usado para o "código do cedente", que é
  a conta, e para o prefixo da agência; pesos de 9 a 2 da direita para a esquerda, o dígito é o
  resto da divisão por 11 e o resto 10 vira `X`). Lido na
  [cópia publicada pela TOTVS](https://tdn.totvs.com/download/attachments/271857827/Doc5175Bloqueto.pdf?api=v2).
- **Bradesco**: [_Manual de Procedimentos Pag-For Bradesco_](https://banco.bradesco/assets/pessoajuridica/pdf/4008-523-0096-MP-Pag-For-Bradesco-Pagamento-Escritural-a-Fornecedores.pdf),
  nº 4008-523-0096, versão 15, 16/06/2017, "Cálculo do dígito de controle da agência e C/C
  Bradesco" (módulo 11 com pesos de 2 a 7; resto 0 dá 0 e resto 1 dá 0 ou `P`; exemplo da
  agência 9999-6).
- **Itaú**: [_Cobrança Bancária, Layout de Arquivos CNAB 400_](https://download.itau.com.br/bankline/layout_cobranca_400bytes_cnab_itau.pdf),
  janeiro de 2017: o campo "DAC [Agência/Conta Corrente]" do código de barras, pelo módulo 10
  do manual (nota 23: pesos 2 e 1 da direita para a esquerda, soma dos algarismos dos produtos,
  10 menos o resto da divisão por 10).
- **Santander**: [_Layout de Arquivo, Débito Automático 150 posições_](https://cms.santander.com.br/sites/WPS/documentos/arq-layout-de-arquivos-download-debito-v5/26-05-19_191016_layout+_+debito-automatico-150-santander-febraban-%28versao-05-de-04-2026%29.pdf),
  versão 05, abril de 2026, "Cálculo do dígito verificador (DV) da conta corrente" (agência,
  `00` e conta pelos pesos 9,7,3,1,0,0,9,7,1,3,1,9,7,3; exemplo 2001 / 01038237-7).

A Caixa (104) ficou de fora: não encontramos a regra do dígito da conta num documento da própria
Caixa.
